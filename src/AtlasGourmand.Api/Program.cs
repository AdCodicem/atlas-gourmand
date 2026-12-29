using AdCodicem.ValueObjects.AspNetCore.Http;
using AdCodicem.ValueObjects.OpenApi;
using Azure.Identity;
using AtlasGourmand.Api.Auth;
using AtlasGourmand.Api.Features.Accounts;
using AtlasGourmand.Api.Features.Journal;
using AtlasGourmand.Api.Features.Wake;
using AtlasGourmand.Api.Mail;
using AtlasGourmand.Api.Security;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Infrastructure;
using AtlasGourmand.Infrastructure.Identity;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(kestrel =>
{
    kestrel.AddServerHeader = false;
    // A journal's part or a request of the accounts; a merge and a photo say their own (endpoint metadata).
    kestrel.Limits.MaxRequestBodySize = 64 * 1024;
});

builder.AddServiceDefaults();
builder.AddPersistence();

var accounts = builder.Configuration.GetSection(AccountOptions.Section).Get<AccountOptions>() ?? new AccountOptions();
var limits = builder.Configuration.GetSection(RateLimitOptions.Section).Get<RateLimitOptions>() ?? new RateLimitOptions();
builder.Services.AddOptions<AccountOptions>().BindConfiguration(AccountOptions.Section).ValidateDataAnnotations().ValidateOnStart();
builder.Services.AddOptions<RateLimitOptions>().BindConfiguration(RateLimitOptions.Section);

// The reader (ADR 0019): Identity's account, the session its cookie, issued by this API. The
// browser never holds a token.
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentActor, HttpCurrentActor>();
builder.Services.AddIdentityCore<AtlasUser>(options =>
    {
        options.User.RequireUniqueEmail = true;
        options.SignIn.RequireConfirmedEmail = true;
        options.Password.RequiredLength = AccountRules.PasswordMinLength;
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequiredUniqueChars = 1;
        options.Lockout.AllowedForNewUsers = true;
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
        options.Tokens.EmailConfirmationTokenProvider = ConfirmationTokenProvider.ProviderName;
        options.Tokens.ChangeEmailTokenProvider = ConfirmationTokenProvider.ProviderName;
    })
    .AddEntityFrameworkStores<AtlasDbContext>()
    .AddSignInManager()
    .AddDefaultTokenProviders()
    .AddTokenProvider<ConfirmationTokenProvider>(ConfirmationTokenProvider.ProviderName)
    .AddPasswordValidator<CommonPasswordValidator>();
builder.Services.Configure<DataProtectionTokenProviderOptions>(options => options.TokenLifespan = TimeSpan.FromHours(1));
// PBKDF2-HMAC-SHA512 at OWASP's count (Password Storage Cheat Sheet: 210,000); a hash made with
// fewer is redone at the next sign-in (SuccessRehashNeeded).
builder.Services.Configure<PasswordHasherOptions>(options => options.IterationCount = 210_000);
builder.Services.Configure<SecurityStampValidatorOptions>(options =>
{
    options.ValidationInterval = TimeSpan.FromMinutes(5);
    // A renewed cookie keeps the moment its session was opened (re-authentication).
    options.OnRefreshingPrincipal = context =>
    {
        ReaderSession.KeepAuthTime(context);
        return Task.CompletedTask;
    };
});

var authentication = builder.Services.AddAuthentication(IdentityConstants.ApplicationScheme);
authentication.AddIdentityCookies();
builder.Services.ConfigureApplicationCookie(cookie =>
{
    cookie.Cookie.Name = ReaderSession.Cookie;
    cookie.Cookie.HttpOnly = true;
    cookie.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    cookie.Cookie.SameSite = SameSiteMode.Strict;
    cookie.Cookie.Path = "/";
    cookie.ExpireTimeSpan = accounts.SessionLength;
    cookie.SlidingExpiration = false;
    // A call without a session answers 401, never a redirect the site's fetch would follow.
    cookie.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    cookie.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});

// Google, once its client is configured (Authentication:Google:ClientId and ClientSecret, the
// secret from Key Vault).
var google = builder.Configuration.GetSection("Authentication:Google");
if (!string.IsNullOrEmpty(google["ClientId"]))
{
    authentication.AddGoogle(GoogleSignIn.Scheme, options =>
    {
        options.ClientId = google["ClientId"]!;
        options.ClientSecret = google["ClientSecret"] ?? "";
        options.CallbackPath = GoogleSignIn.CallbackPath;
        options.SignInScheme = IdentityConstants.ExternalScheme;
        options.ClaimActions.MapJsonKey(GoogleSignIn.VerifiedClaim, "verified_email");
        options.ClaimActions.MapJsonKey(GoogleSignIn.VerifiedClaim, "email_verified");
    });
}

builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());

// The keys that sign the sessions and the links, kept in the database so every revision reads
// them, wrapped by a Key Vault key where one is configured (DataProtection:KeyVaultKey).
var dataProtection = builder.Services.AddDataProtection()
    .SetApplicationName("atlas-gourmand")
    .PersistKeysToDbContext<AtlasDbContext>();
builder.Services.LoadKeysAtTheirFirstUse();
if (builder.Configuration["DataProtection:KeyVaultKey"] is { Length: > 0 } keyVaultKey)
{
    var clientId = builder.Configuration["AZURE_CLIENT_ID"];
    dataProtection.ProtectKeysWithAzureKeyVault(
        new Uri(keyVaultKey),
        string.IsNullOrEmpty(clientId) ? new ManagedIdentityCredential(ManagedIdentityId.SystemAssigned) : new ManagedIdentityCredential(ManagedIdentityId.FromUserAssignedClientId(clientId)));
}

// The site's origin alone, with credentials (ADR 0019).
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins(accounts.SiteOrigin.TrimEnd('/'))
    .AllowCredentials()
    .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE")
    .WithHeaders("Content-Type", CsrfHeader.Name, JournalWriter.Header, RobotCheckFilter.Header)
    .SetPreflightMaxAge(TimeSpan.FromMinutes(10))));

// Behind the Container Apps ingress, its forwarded headers say the client and the scheme; trusted
// only where the configuration says the API runs behind it (Network:TrustForwardedHeaders).
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.ForwardLimit = 1;
    if (builder.Configuration.GetValue<bool>("Network:TrustForwardedHeaders"))
    {
        options.KnownIPNetworks.Clear();
        options.KnownProxies.Clear();
    }
});

builder.Services.AddAtlasRateLimits(limits);

// A year, its subdomains included: the API is HTTPS alone (ASVS V3.4.1).
builder.Services.AddHsts(options =>
{
    options.MaxAge = TimeSpan.FromDays(365);
    options.IncludeSubDomains = true;
});

// The emails (ADR 0021): Scaleway where its key is configured, the outbox otherwise — never in production.
if (!string.IsNullOrEmpty(builder.Configuration[$"{ScalewayOptions.Section}:SecretKey"]))
{
    builder.Services.AddOptions<ScalewayOptions>().BindConfiguration(ScalewayOptions.Section).ValidateDataAnnotations().ValidateOnStart();
    builder.Services.AddHttpClient<IJournalMailer, ScalewayMailer>();
}
else if (builder.Environment.IsProduction())
{
    throw new InvalidOperationException($"Production sends its emails through Scaleway: {ScalewayOptions.Section}:SecretKey is missing.");
}
else
{
    builder.Services.AddSingleton<OutboxMailer>();
    builder.Services.AddSingleton<IJournalMailer>(services => services.GetRequiredService<OutboxMailer>());
}

// The check that a person sends the forms that send an email (ADR 0022): Turnstile where its key is
// configured, none otherwise — never in production.
if (!string.IsNullOrEmpty(builder.Configuration[$"{TurnstileOptions.Section}:SecretKey"]))
{
    builder.Services.AddOptions<TurnstileOptions>().BindConfiguration(TurnstileOptions.Section).ValidateDataAnnotations().ValidateOnStart();
    builder.Services.AddHttpClient<IRobotCheck, TurnstileCheck>();
}
else if (builder.Environment.IsProduction())
{
    throw new InvalidOperationException($"Production checks its forms with Turnstile: {TurnstileOptions.Section}:SecretKey is missing.");
}
else
{
    builder.Services.AddSingleton<IRobotCheck, NoRobotCheck>();
}

builder.Services.AddProblemDetails();
builder.Services.AddValueObjectHttpProblemDetails();
builder.Services.AddValidation();
builder.Services.AddOpenApi(options => options.AddValueObjects());

builder.Services.AddAccounts();
builder.Services.AddJournal();

var app = builder.Build();

app.UseForwardedHeaders();
app.UseExceptionHandler();
app.UseStatusCodePages();
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

app.UseMiddleware<SecurityHeaders>();
app.UseCors();
app.UseMiddleware<CsrfHeader>();
app.UseMiddleware<SessionKeys>();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
    app.MapScalarApiReference().AllowAnonymous();
}

if (!app.Environment.IsProduction() && app.Services.GetService<OutboxMailer>() is { } outbox)
{
    // The local stack and the tests follow the emails' links from here.
    app.MapGet("/dev/outbox", () => TypedResults.Ok(outbox.Sent)).AllowAnonymous().ExcludeFromDescription();
}

app.MapDefaultEndpoints();
app.MapGroup(string.Empty).WithValueObjectProblemDetails().MapAccounts().MapJournal().MapWake();

app.Run();

/// <summary>The API's entry point, visible to the integration tests' host.</summary>
public partial class Program;
