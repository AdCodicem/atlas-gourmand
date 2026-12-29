using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace AtlasGourmand.Infrastructure;

/// <summary>Registers the persistence layer.</summary>
public static class DependencyInjection
{
    /// <summary>The connection string's name: <c>ConnectionStrings:atlasdb</c>.</summary>
    public const string DatabaseName = "atlasdb";

    /// <summary>
    /// The <see cref="AtlasDbContext"/> on Azure SQL (ADR 0007), stamping audit fields on save,
    /// with its health check, traces and retries on transient faults. The host registers an
    /// <see cref="Domain.Auditing.ICurrentActor"/>.
    /// </summary>
    public static TBuilder AddPersistence<TBuilder>(this TBuilder builder)
        where TBuilder : IHostApplicationBuilder
    {
        var connectionString = builder.Configuration.GetConnectionString(DatabaseName)
            ?? throw new InvalidOperationException($"The connection string '{DatabaseName}' is missing.");
        builder.Services.AddSingleton(TimeProvider.System);
        builder.Services.AddScoped<AuditInterceptor>();
        builder.Services.AddSingleton<DatabaseUse>();
        builder.Services.AddDbContext<AtlasDbContext>((services, options) => options
            .UseAzureSql(connectionString, AtlasDbContext.ConfigureAzureSql)
            .AddInterceptors(services.GetRequiredService<AuditInterceptor>(), services.GetRequiredService<DatabaseUse>()));
        builder.EnrichSqlServerDbContext<AtlasDbContext>();
        return builder;
    }
}
