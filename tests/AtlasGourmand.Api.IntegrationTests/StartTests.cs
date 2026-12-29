using System.Net;
using System.Net.Sockets;
using AwesomeAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Time.Testing;

namespace AtlasGourmand.Api.IntegrationTests;

/// <summary>
/// The API while its database is paused (ADR 0020): a server that takes the connections and never
/// answers them, as one that resumes. Each connection would wake the real one and spend its free
/// month: none is made before a reader needs it.
/// </summary>
public sealed class StartTests : IAsyncLifetime
{
    private readonly TcpListener _paused = new(IPAddress.Loopback, 0);
    private readonly FakeTimeProvider _clock = new();
    private readonly CancellationTokenSource _leaving = CancellationTokenSource.CreateLinkedTokenSource(Ct);
    private WebApplicationFactory<Program>? _api;

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    public ValueTask InitializeAsync()
    {
        _paused.Start();
        _api = new WebApplicationFactory<Program>().WithWebHostBuilder(builder => builder
            .UseEnvironment("Testing")
            .UseSetting("ConnectionStrings:atlasdb", $"Server=tcp:127.0.0.1,{((IPEndPoint)_paused.LocalEndpoint).Port};Database=atlasdb;User Id=x;Password=x;Connect Timeout=60")
            .UseSetting("Accounts:SiteOrigin", ApiFactory.SiteOrigin)
            .ConfigureTestServices(services => services
                .AddSingleton<TimeProvider>(_clock)
                .Configure<HostOptions>(host => host.ShutdownTimeout = TimeSpan.FromSeconds(1))));
        return ValueTask.CompletedTask;
    }

    public async ValueTask DisposeAsync()
    {
        await _leaving.CancelAsync();
        await _api!.DisposeAsync();
        _paused.Dispose();
        _leaving.Dispose();
    }

    private HttpClient NewClient()
    {
        var client = _api!.CreateClient();
        client.DefaultRequestHeaders.Add("X-CSRF", "1");
        return client;
    }

    [Theory]
    [InlineData("/health", HttpStatusCode.OK)]
    [InlineData("/robots.txt", HttpStatusCode.OK)]
    [InlineData("/journal", HttpStatusCode.Unauthorized)]
    [InlineData("/account", HttpStatusCode.Unauthorized)]
    [InlineData("/", HttpStatusCode.Unauthorized)]
    [InlineData("/wp-login.php", HttpStatusCode.Unauthorized)]
    public async Task Call_without_a_session_should_answer_and_leave_the_database_asleep(string path, HttpStatusCode expected)
    {
        // Well under the connection's minute: a start that waits for the database never makes it.
        var response = await Task.Run(() => NewClient().GetAsync(path, Ct), Ct).WaitAsync(TimeSpan.FromSeconds(20), Ct);

        // A day of the API's own work: the sweep waits for a reader too.
        for (var hour = 0; hour < 24; hour++)
        {
            _clock.Advance(TimeSpan.FromHours(1));
            await Task.Delay(10, Ct);
        }

        response.StatusCode.Should().Be(expected);
        _paused.Pending().Should().BeFalse("nobody asked for the database");
    }

    [Fact]
    public async Task Wake_should_ask_for_the_database()
    {
        var answer = NewClient().PostAsync("/wake", null, _leaving.Token);

        using var connection = await _paused.AcceptTcpClientAsync(Ct).AsTask().WaitAsync(TimeSpan.FromSeconds(20), Ct);

        connection.Connected.Should().BeTrue();
        answer.IsCompleted.Should().BeFalse("it answers once the database is there");
    }
}
