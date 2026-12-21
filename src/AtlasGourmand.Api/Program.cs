using System.Threading.RateLimiting;
using AdCodicem.ValueObjects.AspNetCore.Http;
using AdCodicem.ValueObjects.OpenApi;
using AtlasGourmand.Api.Auth;
using AtlasGourmand.Api.Features.Journal;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Infrastructure;
using Microsoft.AspNetCore.Authorization;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.AddPersistence();

// The reader: an access token from an OIDC provider, its authority and audience read from
// Authentication:Schemes:Bearer. The local stack no longer runs one: the API issues its own
// session with ASP.NET Core Identity next (ADRs 0005 and 0019, M06 slice 2).
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentActor, HttpCurrentActor>();
builder.Services.AddAuthentication().AddJwtBearer(options =>
{
    options.MapInboundClaims = false;
    options.RequireHttpsMetadata = !builder.Environment.IsDevelopment();
});
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy(JournalEndpoints.RateLimitPolicy, context => RateLimitPartition.GetFixedWindowLimiter(
        context.User.FindFirst("sub")?.Value ?? "anonymous",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 60, Window = TimeSpan.FromMinutes(1) }));
});

builder.Services.AddProblemDetails();
builder.Services.AddValueObjectHttpProblemDetails();
builder.Services.AddValidation();
builder.Services.AddOpenApi(options => options.AddValueObjects());

builder.Services.AddJournal();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
    app.MapScalarApiReference().AllowAnonymous();
}

app.MapDefaultEndpoints();
app.MapGroup(string.Empty).WithValueObjectProblemDetails().MapJournal();

app.Run();

/// <summary>The API's entry point, visible to the integration tests' host.</summary>
public partial class Program;
