using System.Net;
using System.Net.Sockets;
using AwesomeAssertions;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace AtlasGourmand.Api.IntegrationTests;

/// <summary>
/// The API's start while its database is paused (ADR 0020): a server that takes the connections
/// and never answers them, as one that resumes.
/// </summary>
public sealed class StartTests : IDisposable
{
    private readonly TcpListener _paused = new(IPAddress.Loopback, 0);

    public StartTests() => _paused.Start();

    public void Dispose() => _paused.Dispose();

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Start_should_listen_while_the_database_resumes()
    {
        await using var api = new WebApplicationFactory<Program>().WithWebHostBuilder(builder => builder
            .UseEnvironment("Testing")
            .UseSetting("ConnectionStrings:atlasdb", $"Server=tcp:127.0.0.1,{((IPEndPoint)_paused.LocalEndpoint).Port};Database=atlasdb;User Id=x;Password=x;Connect Timeout=60")
            .UseSetting("Accounts:SiteOrigin", ApiFactory.SiteOrigin)
            // The keys are still being asked for when the test ends: the host doesn't wait for them.
            .ConfigureServices(services => services.Configure<HostOptions>(host => host.ShutdownTimeout = TimeSpan.FromSeconds(1))));

        // Well under the connection's minute: a start that waits for the database never makes it.
        var health = await Task.Run(() => api.CreateClient().GetAsync("/health", Ct), Ct).WaitAsync(TimeSpan.FromSeconds(20), Ct);

        health.StatusCode.Should().Be(HttpStatusCode.OK);
        api.Services.GetServices<IHostedService>().Should().NotContain(service => service.GetType().Assembly == typeof(IDataProtectionBuilder).Assembly);
    }
}
