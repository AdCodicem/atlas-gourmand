using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.AspNetCore.Http.HttpResults;
using Yarp.ReverseProxy.Transforms;

namespace AtlasGourmand.Bff;

/// <summary>The reader as the site sees it: never a token, only who they are.</summary>
/// <param name="Sub">The reader's identifier at the provider.</param>
/// <param name="Name">The reader's display name, when the provider gives one.</param>
/// <param name="Email">The reader's email address, when the provider gives one.</param>
public sealed record BffUser(string Sub, string? Name, string? Email);

/// <summary>Sign-in, sign-out and the signed-in reader: <c>/bff</c>.</summary>
internal static class BffEndpoints
{
    public const string SignedInPolicy = "signed-in";

    public static IEndpointRouteBuilder MapBff(this IEndpointRouteBuilder endpoints)
    {
        var bff = endpoints.MapGroup("/bff");

        // A local return address only: never an open redirect.
        bff.MapGet("/login", (string? returnUrl) => TypedResults.Challenge(
            new AuthenticationProperties { RedirectUri = IsLocal(returnUrl) ? returnUrl : "/" },
            [OpenIdConnectDefaults.AuthenticationScheme]));

        bff.MapPost("/logout", () => TypedResults.SignOut(
            new AuthenticationProperties { RedirectUri = "/" },
            [CookieAuthenticationDefaults.AuthenticationScheme, OpenIdConnectDefaults.AuthenticationScheme]))
            .RequireAuthorization(SignedInPolicy);

        bff.MapGet("/user", Results<Ok<BffUser>, UnauthorizedHttpResult> (HttpContext context) =>
            context.User.FindFirst("sub")?.Value is { } sub
                ? TypedResults.Ok(new BffUser(sub, context.User.FindFirst("name")?.Value, context.User.FindFirst("email")?.Value))
                : TypedResults.Unauthorized());

        return endpoints;
    }

    private static bool IsLocal(string? url) =>
        !string.IsNullOrEmpty(url) && url[0] == '/' && (url.Length == 1 || (url[1] != '/' && url[1] != '\\'));
}

/// <summary>Adds the reader's access token to what goes to the API, and nothing of the cookie.</summary>
internal static class ApiForwarding
{
    public static async ValueTask AddAccessTokenAsync(RequestTransformContext context)
    {
        context.ProxyRequest.Headers.Remove("Cookie");
        var token = await context.HttpContext.GetTokenAsync("access_token");
        if (token is not null)
        {
            context.ProxyRequest.Headers.Authorization = new("Bearer", token);
        }
    }
}

/// <summary>
/// A state-changing call must carry <c>X-CSRF: 1</c>: a cross-site form can't set a header, and a
/// cross-site script can't send one without a CORS preflight this host never grants.
/// </summary>
internal sealed class RequireCsrfHeaderMiddleware(RequestDelegate next)
{
    public Task InvokeAsync(HttpContext context)
    {
        var guarded = context.Request.Path.StartsWithSegments("/api") || context.Request.Path.StartsWithSegments("/bff/logout");
        if (guarded && !HttpMethods.IsGet(context.Request.Method) && !HttpMethods.IsHead(context.Request.Method)
            && context.Request.Headers["X-CSRF"] != "1")
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            return Task.CompletedTask;
        }

        return next(context);
    }
}
