using Microsoft.Data.SqlClient;
using Testcontainers.MsSql;

[assembly: AssemblyFixture(typeof(AtlasGourmand.Api.IntegrationTests.SqlServer))]

namespace AtlasGourmand.Api.IntegrationTests;

/// <summary>
/// The one SQL Server 2025 container the whole suite runs on (Testcontainers), started once for the
/// assembly: each <see cref="ApiFactory"/> takes a database of its own on it. Starting a container
/// per test class started several at once, and one of them sometimes died at startup.
/// </summary>
public sealed class SqlServer : IAsyncLifetime
{
    private readonly MsSqlContainer _container = new MsSqlBuilder("mcr.microsoft.com/mssql/server:2025-latest").Build();

    /// <summary>A connection string to <paramref name="catalog"/> on the server, created on first use.</summary>
    public string ConnectionStringFor(string catalog) =>
        new SqlConnectionStringBuilder(_container.GetConnectionString()) { InitialCatalog = catalog }.ConnectionString;

    public async ValueTask InitializeAsync() => await _container.StartAsync();

    public ValueTask DisposeAsync() => _container.DisposeAsync();
}
