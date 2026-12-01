using AtlasGourmand.Bff;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Yarp.ReverseProxy.Transforms;

// The backend for the front end: the site never holds a token. The BFF signs the reader in with
// OpenID Connect (code flow with PKCE), keeps the tokens in its session cookie (HttpOnly, Secure,
// SameSite=Strict, __Host- prefixed), and forwards /api/** to the API with the access token.
var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();

builder.Services.AddAuthentication(options =>
    {
        options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = OpenIdConnectDefaults.AuthenticationScheme;
    })
    .AddCookie(options =>
    {
        options.Cookie.Name = "__Host-atlas";
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        options.Cookie.SameSite = SameSiteMode.Strict;
        options.Cookie.Path = "/";
        // An API call answers 401, never a redirect the site's fetch would follow.
        options.Events.OnRedirectToLogin = context =>
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
    })
    // Authority, ClientId (and ClientSecret outside development) from Authentication:Schemes:OpenIdConnect.
    .AddOpenIdConnect(options =>
    {
        options.ResponseType = "code";
        options.UsePkce = true;
        options.SaveTokens = true;
        options.MapInboundClaims = false;
        options.GetClaimsFromUserInfoEndpoint = true;
        options.Scope.Add("openid");
        options.Scope.Add("profile");
        options.Scope.Add("email");
        options.RequireHttpsMetadata = !builder.Environment.IsDevelopment();
        options.TokenValidationParameters.NameClaimType = "name";
        // The OIDC correlation cookies must survive the provider's redirect back.
        options.CorrelationCookie.SameSite = SameSiteMode.Lax;
        options.NonceCookie.SameSite = SameSiteMode.Lax;
    });
// Challenged through the cookie scheme: an API call without a session answers 401, never a
// redirect to the provider that the site's fetch would follow.
builder.Services.AddAuthorizationBuilder()
    .AddPolicy(BffEndpoints.SignedInPolicy, policy => policy
        .AddAuthenticationSchemes(CookieAuthenticationDefaults.AuthenticationScheme)
        .RequireAuthenticatedUser());

builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"))
    .AddServiceDiscoveryDestinationResolver()
    .AddTransforms(transforms => transforms.AddRequestTransform(ApiForwarding.AddAccessTokenAsync));

var app = builder.Build();

app.UseMiddleware<RequireCsrfHeaderMiddleware>();
app.UseAuthentication();
app.UseAuthorization();

app.MapDefaultEndpoints();
app.MapBff();
app.MapReverseProxy();

app.Run();

/// <summary>The BFF's entry point, visible to tests.</summary>
public partial class Program;
