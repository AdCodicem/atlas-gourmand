namespace AtlasGourmand.Api.Security;

/// <summary>
/// A state-changing call carries <c>X-CSRF: 1</c> (ADR 0019): the header forces a CORS preflight,
/// which only the site's origin passes, and a form from another site can't set it.
/// </summary>
internal sealed class CsrfHeader(RequestDelegate next)
{
    public const string Name = "X-CSRF";

    public async Task InvokeAsync(HttpContext context)
    {
        if (!HttpMethods.IsGet(context.Request.Method)
            && !HttpMethods.IsHead(context.Request.Method)
            && !HttpMethods.IsOptions(context.Request.Method)
            && context.Request.Headers[Name] != "1")
        {
            await TypedResults.Problem(
                title: "A state-changing call carries the X-CSRF header.",
                statusCode: StatusCodes.Status400BadRequest,
                extensions: new Dictionary<string, object?> { ["code"] = "csrf" })
                .ExecuteAsync(context);
            return;
        }

        await next(context);
    }
}

/// <summary>The headers every answer of the API carries (M06, « Security »); HSTS is <c>UseHsts</c>'s.</summary>
internal sealed class SecurityHeaders(RequestDelegate next)
{
    public Task InvokeAsync(HttpContext context)
    {
        var headers = context.Response.Headers;
        headers.XContentTypeOptions = "nosniff";
        headers.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
        headers["Referrer-Policy"] = "no-referrer";
        return next(context);
    }
}
