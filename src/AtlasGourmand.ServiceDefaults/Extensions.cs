using System.Globalization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Hosting;
using OpenTelemetry;
using OpenTelemetry.Metrics;
using OpenTelemetry.Trace;
using Serilog;

namespace Microsoft.Extensions.Hosting;

/// <summary>
/// What every service of the backend shares: Serilog as the logging provider exporting over
/// OTLP, OpenTelemetry traces and metrics, health checks, service discovery and resilient
/// HTTP clients. Nothing here depends on Aspire: the OTLP endpoint and the service name come
/// from the standard <c>OTEL_*</c> variables, which the AppHost or the platform sets.
/// </summary>
public static class ServiceDefaultsExtensions
{
    private const string HealthEndpointPath = "/health";
    private const string ReadinessEndpointPath = "/health/ready";

    /// <summary>Adds the shared defaults to a service.</summary>
    public static TBuilder AddServiceDefaults<TBuilder>(this TBuilder builder)
        where TBuilder : IHostApplicationBuilder
    {
        builder.AddSerilogDefaults();
        builder.ConfigureOpenTelemetry();
        builder.AddDefaultHealthChecks();
        builder.Services.AddServiceDiscovery();
        builder.Services.ConfigureHttpClientDefaults(http =>
        {
            http.AddStandardResilienceHandler();
            http.AddServiceDiscovery();
        });
        return builder;
    }

    /// <summary>
    /// Serilog replaces the logger factory: code logs through <c>ILogger</c>, Serilog writes to the
    /// console and, when an OTLP endpoint is set, exports with the current trace and span ids. It is
    /// the only OTLP log path, so logs never arrive twice.
    /// </summary>
    public static TBuilder AddSerilogDefaults<TBuilder>(this TBuilder builder)
        where TBuilder : IHostApplicationBuilder
    {
        var exportsOtlp = HasOtlpEndpoint(builder);
        builder.Services.AddSerilog((services, configuration) =>
        {
            configuration
                .ReadFrom.Configuration(builder.Configuration)
                .ReadFrom.Services(services)
                .Enrich.FromLogContext()
                .WriteTo.Console(formatProvider: CultureInfo.InvariantCulture);
            if (exportsOtlp)
            {
                configuration.WriteTo.OpenTelemetry();
            }
        });
        return builder;
    }

    /// <summary>Traces and metrics of ASP.NET Core, HttpClient and the runtime.</summary>
    public static TBuilder ConfigureOpenTelemetry<TBuilder>(this TBuilder builder)
        where TBuilder : IHostApplicationBuilder
    {
        builder.Services.AddOpenTelemetry()
            .WithMetrics(metrics => metrics
                .AddAspNetCoreInstrumentation()
                .AddHttpClientInstrumentation()
                .AddRuntimeInstrumentation())
            .WithTracing(tracing => tracing
                .AddSource(builder.Environment.ApplicationName)
                .AddAspNetCoreInstrumentation(options =>
                    // Health probes would drown every trace.
                    options.Filter = context =>
                        !context.Request.Path.StartsWithSegments(HealthEndpointPath))
                .AddHttpClientInstrumentation());

        if (HasOtlpEndpoint(builder))
        {
            builder.Services.AddOpenTelemetry().UseOtlpExporter();
        }

        return builder;
    }

    /// <summary>A <c>self</c> check tagged <c>live</c>; dependencies add their own.</summary>
    public static TBuilder AddDefaultHealthChecks<TBuilder>(this TBuilder builder)
        where TBuilder : IHostApplicationBuilder
    {
        builder.Services.AddHealthChecks().AddCheck("self", () => HealthCheckResult.Healthy(), ["live"]);
        return builder;
    }

    /// <summary>
    /// <c>/health</c>, in every environment: the <c>live</c> checks alone, which touch no
    /// dependency — the platform's probes call it, and a paused database must not fail them or
    /// be woken by them (ADR 0020). Its answer is the status alone. In Development,
    /// <c>/health/ready</c> runs every check, the database's included.
    /// </summary>
    public static WebApplication MapDefaultEndpoints(this WebApplication app)
    {
        app.MapHealthChecks(HealthEndpointPath, new HealthCheckOptions
        {
            Predicate = check => check.Tags.Contains("live"),
        }).AllowAnonymous();

        if (app.Environment.IsDevelopment())
        {
            app.MapHealthChecks(ReadinessEndpointPath).AllowAnonymous();
        }

        return app;
    }

    private static bool HasOtlpEndpoint(IHostApplicationBuilder builder) =>
        !string.IsNullOrWhiteSpace(builder.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"]);
}
