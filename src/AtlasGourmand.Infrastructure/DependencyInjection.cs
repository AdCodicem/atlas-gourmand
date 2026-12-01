using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Npgsql;

namespace AtlasGourmand.Infrastructure;

/// <summary>Registers the persistence layer.</summary>
public static class DependencyInjection
{
    /// <summary>The connection string's name: <c>ConnectionStrings:atlasdb</c>.</summary>
    public const string DatabaseName = "atlasdb";

    /// <summary>
    /// The PostgreSQL data source (with its health check, traces and metrics) and the
    /// <see cref="AtlasDbContext"/>, stamping audit fields on save. The host registers an
    /// <see cref="Domain.Auditing.ICurrentActor"/>.
    /// </summary>
    public static TBuilder AddPersistence<TBuilder>(this TBuilder builder)
        where TBuilder : IHostApplicationBuilder
    {
        builder.AddNpgsqlDataSource(DatabaseName);
        builder.Services.AddSingleton(TimeProvider.System);
        builder.Services.AddScoped<AuditInterceptor>();
        builder.Services.AddDbContext<AtlasDbContext>((services, options) => options
            .UseNpgsql(services.GetRequiredService<NpgsqlDataSource>())
            .AddInterceptors(services.GetRequiredService<AuditInterceptor>()));
        return builder;
    }
}
