using System.Net.Http.Json;
using System.Text.RegularExpressions;
using AtlasGourmand.Api.Features.Accounts;
using AtlasGourmand.Api.Mail;
using AtlasGourmand.Api.Security;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Mvc.Testing.Handlers;
using Microsoft.AspNetCore.TestHost;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;

namespace AtlasGourmand.Api.IntegrationTests;

/// <summary>
/// The API on a real SQL Server 2025, the engine Azure SQL runs — a database of its own on the
/// suite's one container (<see cref="SqlServer"/>), migrated once —, with a fixed clock and the
/// emails kept in its outbox. Readers sign up and in as the site does:
/// over HTTPS (the session cookie is <c>__Host-</c>), every state-changing call with <c>X-CSRF</c>.
/// </summary>
public class ApiFactory(SqlServer sql) : WebApplicationFactory<Program>, IAsyncLifetime
{
    public const string SiteOrigin = "https://www.example.test";
    public const string Password = "trois-graines-de-cumin";

    /// <summary>This factory's database: its own, so test classes never see each other's readers.</summary>
    private readonly string _catalog = $"atlas_{Guid.NewGuid():N}";

    public FakeTimeProvider Clock { get; } = new(new DateTimeOffset(2026, 11, 30, 12, 0, 0, TimeSpan.Zero));

    /// <summary>Every email the API sent, oldest first.</summary>
    public IReadOnlyCollection<JournalMail> Outbox => Services.GetRequiredService<OutboxMailer>().Sent;

    private string ConnectionString => sql.ConnectionStringFor(_catalog);

    /// <summary>Another database on the same server: a test of the migrations themselves.</summary>
    public string ConnectionStringFor(string catalog) => sql.ConnectionStringFor($"{catalog}_{_catalog}");

    public async ValueTask InitializeAsync()
    {
        // Migrated before the host starts, as the migrations job does before a revision.
        var options = new DbContextOptionsBuilder<AtlasDbContext>().UseSqlServer(ConnectionString).Options;
        await using var db = new AtlasDbContext(options);
        await db.Database.MigrateAsync();
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        GC.SuppressFinalize(this);
    }

    /// <summary>A client as the site's: HTTPS, its own cookies, <c>X-CSRF</c> on every call.</summary>
    public HttpClient NewClient()
    {
        var client = CreateDefaultClient(new Uri("https://localhost"), new CookieContainerHandler(), new KeptCookiesHandler(), new OperationIdHandler());
        client.DefaultRequestHeaders.Add("X-CSRF", "1");
        return client;
    }

    /// <summary>The last email sent to <paramref name="to"/> of that kind.</summary>
    public JournalMail LastMail(string to, JournalMailKind kind) =>
        Outbox.Last(mail => mail.Kind == kind && string.Equals(mail.To, to, StringComparison.OrdinalIgnoreCase));

    /// <summary>A link's query parameters.</summary>
    public static Dictionary<string, string> QueryOf(JournalMail mail) =>
        QueryHelpers.ParseQuery(mail.Link!.Query).ToDictionary(pair => pair.Key, pair => pair.Value.ToString());

    /// <summary>A reader signed up, confirmed from the outbox and signed in: their client holds the session.</summary>
    public async Task<HttpClient> SignedInAsync(string email, string name = "Lou", CancellationToken cancellationToken = default)
    {
        var client = NewClient();
        var signUp = await client.PostAsJsonAsync("/auth/sign-up", new { name, email, password = Password, language = "fr" }, cancellationToken);
        signUp.EnsureSuccessStatusCode();
        var query = QueryOf(LastMail(email, JournalMailKind.ConfirmAddress));
        var confirm = await client.PostAsJsonAsync("/auth/confirm", new { user = query["user"], code = query["code"] }, cancellationToken);
        confirm.EnsureSuccessStatusCode();
        return client;
    }

    /// <summary>Deletes the account signed in on <paramref name="client"/>, giving <paramref name="current"/> as its password.</summary>
    public static Task<HttpResponseMessage> DeleteAccountAsync(HttpClient client, string? current, CancellationToken cancellationToken = default) =>
        client.SendAsync(new HttpRequestMessage(HttpMethod.Delete, "/account") { Content = JsonContent.Create(new { current }) }, cancellationToken);

    /// <summary>Settings a derived factory changes (the rate limits' test).</summary>
    protected virtual void Configure(IWebHostBuilder builder)
    {
        builder.UseSetting("RateLimits:SignInPerMinute", "10000");
        builder.UseSetting("RateLimits:SignUpPerHour", "10000");
        builder.UseSetting("RateLimits:MailPerHour", "10000");
        builder.UseSetting("RateLimits:MailPerAddressPerHour", "10000");
        builder.UseSetting("RateLimits:WakePerMinute", "10000");
        builder.UseSetting("RateLimits:ReaderPerMinute", "10000");
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:atlasdb", ConnectionString);
        builder.UseSetting("Accounts:SiteOrigin", SiteOrigin);
        Configure(builder);
        builder.ConfigureTestServices(services =>
        {
            services.AddSingleton<TimeProvider>(Clock);
            // Every request checks the session's security stamp: a session another change ended ends at once.
            services.Configure<SecurityStampValidatorOptions>(options => options.ValidationInterval = TimeSpan.Zero);
        });
    }
}

/// <summary>
/// Draws an operation id for every write that carries none, as the site does; a request that says
/// <c>Idempotency-Key: keep</c> is sent as it is, without one.
/// </summary>
public sealed class OperationIdHandler : DelegatingHandler
{
    public const string Header = "Idempotency-Key";

    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        if (request.Method != HttpMethod.Get && request.Method != HttpMethod.Options)
        {
            if (request.Headers.TryGetValues(Header, out var given) && given.Single() == "keep")
            {
                request.Headers.Remove(Header);
            }
            else if (!request.Headers.Contains(Header))
            {
                request.Headers.Add(Header, Guid.NewGuid().ToString());
            }
        }

        return base.SendAsync(request, cancellationToken);
    }
}

/// <summary>
/// Keeps a session's cookie whatever the day the tests run: it ends by the API's fixed clock, and
/// the client's container would read that date against the real one, dropping it from the thirtieth
/// day on. A cookie the API takes back (1970) is still dropped.
/// </summary>
public sealed partial class KeptCookiesHandler : DelegatingHandler
{
    private const string SetCookie = "Set-Cookie";

    [GeneratedRegex("expires=(?!Thu, 01 Jan 1970)[^;]+", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 1000)]
    private static partial Regex Expiry { get; }

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var response = await base.SendAsync(request, cancellationToken);
        if (response.Headers.TryGetValues(SetCookie, out var cookies))
        {
            var kept = cookies.Select(cookie => Expiry.Replace(cookie, "expires=Fri, 31 Dec 2999 23:59:59 GMT")).ToList();
            response.Headers.Remove(SetCookie);
            response.Headers.TryAddWithoutValidation(SetCookie, kept);
        }

        return response;
    }
}

/// <summary>
/// The API with a Google of its own: every code opens the identity <see cref="Key"/>, at an address
/// that isn't the reader's.
/// </summary>
public sealed class GoogleApiFactory(SqlServer sql) : ApiFactory(sql)
{
    public const string Key = "google-of-another-address";

    protected override void Configure(IWebHostBuilder builder)
    {
        base.Configure(builder);
        builder.UseSetting("Authentication:Google:ClientId", "a-client");
        builder.UseSetting("Authentication:Google:ClientSecret", "a-secret");
        builder.ConfigureTestServices(services => services.Configure<GoogleOptions>(
            GoogleSignIn.Scheme, options => options.BackchannelHttpHandler = new Google()));
    }

    private sealed class Google : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
            Task.FromResult(new HttpResponseMessage
            {
                Content = request.Method == HttpMethod.Post
                    ? JsonContent.Create(new { access_token = "a-token", token_type = "Bearer", expires_in = 3600 })
                    : JsonContent.Create(new { id = Key, sub = Key, email = "elsewhere@example.test", verified_email = true, email_verified = true, given_name = "Lou" }),
            });
    }
}

/// <summary>The API with its production rate limits.</summary>
public sealed class LimitedApiFactory(SqlServer sql) : ApiFactory(sql)
{
    protected override void Configure(IWebHostBuilder builder)
    {
        builder.UseSetting("RateLimits:SignUpPerHour", "2");
        builder.UseSetting("RateLimits:MailPerAddressPerHour", "1");
    }
}

/// <summary>The API asking the forms that send an email for a proof: good for one form alone, as Turnstile's.</summary>
public sealed class CheckedApiFactory(SqlServer sql) : ApiFactory(sql)
{
    /// <summary>The proof of a check that failed.</summary>
    public const string Unjudged = "unjudged";

    /// <summary>The one good proof for a form, by the action its page names.</summary>
    public static string Proof(string action) => $"a-person:{action}";

    protected override void Configure(IWebHostBuilder builder)
    {
        base.Configure(builder);
        builder.ConfigureTestServices(services => services.AddSingleton<IRobotCheck, ProofCheck>());
    }

    private sealed class ProofCheck : IRobotCheck
    {
        public Task<RobotVerdict> JudgeAsync(string? proof, string action, CancellationToken cancellationToken) =>
            Task.FromResult(proof == Unjudged ? RobotVerdict.Unknown
                : proof == Proof(action) ? RobotVerdict.Person
                : RobotVerdict.Robot);
    }
}
