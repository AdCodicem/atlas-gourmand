using System.Security.Claims;
using AtlasGourmand.Api.Features.Accounts.Closing;
using AtlasGourmand.Api.Features.Accounts.Confirm;
using AtlasGourmand.Api.Features.Accounts.Email;
using AtlasGourmand.Api.Features.Accounts.Passwords;
using AtlasGourmand.Api.Features.Accounts.Profile;
using AtlasGourmand.Api.Features.Accounts.SignIn;
using AtlasGourmand.Api.Features.Accounts.SignUp;
using AtlasGourmand.Api.Features.Accounts.Sweep;
using AtlasGourmand.Api.Security;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>The readers' accounts (ADRs 0005 and 0019): <c>/auth</c>, anonymous, and <c>/account</c>, signed in.</summary>
internal static class AccountEndpoints
{
    public static IServiceCollection AddAccounts(this IServiceCollection services) => services
        .AddSingleton<SecurityLog>()
        .AddScoped<Reauthentication>()
        .AddScoped<AccountMail>()
        .AddSingleton<AddressThrottle>()
        .AddScoped<SignUpHandler>()
        .AddScoped<SignInHandler>()
        .AddScoped<ConfirmHandler>()
        .AddScoped<PasswordsHandler>()
        .AddScoped<GoogleSignIn>()
        .AddScoped<ProfileHandler>()
        .AddScoped<ChangeEmailHandler>()
        .AddScoped<ClosingHandler>()
        .AddSingleton<UnconfirmedAccountsSweeper>()
        .AddHostedService(services => services.GetRequiredService<UnconfirmedAccountsSweeper>());

    public static IEndpointRouteBuilder MapAccounts(this IEndpointRouteBuilder endpoints)
    {
        var auth = endpoints.MapGroup("/auth").WithTags("Accounts").AllowAnonymous();

        auth.MapPost("/sign-up", (SignUpRequest request, SignUpHandler handler, CancellationToken ct) => handler.HandleAsync(request, ct))
            .RequireRateLimiting(RateLimits.SignUp)
            .RequireRobotCheck(RobotActions.SignUp)
            .WithSummary("Opens an account and sends the link that confirms its address; the same answer for any address.");
        auth.MapPost("/confirm", (ConfirmRequest request, ConfirmHandler handler) => handler.ConfirmAsync(request))
            .RequireRateLimiting(RateLimits.SignIn)
            .WithSummary("Confirms an address from its link, and signs the reader in.");
        auth.MapPost("/resend-confirmation", (ResendConfirmationRequest request, ConfirmHandler handler, CancellationToken ct) => handler.ResendAsync(request, ct))
            .RequireRateLimiting(RateLimits.Mail)
            .RequireRobotCheck(RobotActions.ResendConfirmation)
            .WithSummary("Sends the confirmation link again; the same answer for any address.");
        auth.MapPost("/sign-in", (SignInRequest request, SignInHandler handler, CancellationToken ct) => handler.HandleAsync(request, ct))
            .RequireRateLimiting(RateLimits.SignIn)
            .WithSummary("Signs a reader in with their address and password.");
        auth.MapPost("/forgot", (ForgotPasswordRequest request, PasswordsHandler handler, CancellationToken ct) => handler.ForgotAsync(request, ct))
            .RequireRateLimiting(RateLimits.Mail)
            .RequireRobotCheck(RobotActions.Forgot)
            .WithSummary("Sends the link that chooses a new password to a confirmed address; the same answer for any address.");
        auth.MapPost("/reset", (ResetPasswordRequest request, PasswordsHandler handler) => handler.ResetAsync(request))
            .RequireRateLimiting(RateLimits.SignIn)
            .WithSummary("Chooses a new password from its link, ends every other session and signs the reader in.");
        auth.MapPost("/sign-out", async (SignInManager<AtlasUser> signIn) =>
            {
                await signIn.SignOutAsync();
                return TypedResults.NoContent();
            })
            .WithSummary("Ends the session.");
        auth.MapGet("/google", (string? @return, bool? link, GoogleSignIn google, ClaimsPrincipal user) => google.ChallengeAsync(@return, link == true, user))
            .RequireRateLimiting(RateLimits.SignIn)
            .WithSummary("Google's sign-in, or its link to the account signed in, whose session must be recent: a navigation, never a fetch.");
        auth.MapGet("/google/done", (string? @return, GoogleSignIn google, HttpContext context) => google.DoneAsync(context, @return))
            .ExcludeFromDescription();
        auth.MapPost("/email/confirm", (ConfirmEmailChangeRequest request, ChangeEmailHandler handler, CancellationToken ct) => handler.ConfirmAsync(request, ct))
            .RequireRateLimiting(RateLimits.SignIn)
            .WithSummary("Confirms a new address from its link, on whatever device opens it, and signs the reader in.");

        var account = endpoints.MapGroup("/account").WithTags("Accounts").RequireRateLimiting(RateLimits.Reader);

        account.MapGet("/", (ProfileHandler handler, ClaimsPrincipal user) => handler.GetAsync(user))
            .WithSummary("The signed-in reader's account.");
        account.MapPatch("/", (RenameRequest request, ProfileHandler handler, ClaimsPrincipal user) => handler.RenameAsync(request, user))
            .WithSummary("Renames the reader.");
        account.MapPut("/photo", (PhotoRequest request, ProfileHandler handler, ClaimsPrincipal user) => handler.SetPhotoAsync(request, user))
            .WithMetadata(new Microsoft.AspNetCore.Mvc.RequestSizeLimitAttribute(160 * 1024))
            .WithSummary("Sets the passport photo.");
        account.MapDelete("/photo", (ProfileHandler handler, ClaimsPrincipal user) => handler.RemovePhotoAsync(user))
            .WithSummary("Removes the passport photo.");
        account.MapPost("/email", (ChangeEmailRequest request, ChangeEmailHandler handler, ClaimsPrincipal user, CancellationToken ct) => handler.RequestAsync(request, user, ct))
            .RequireRateLimiting(RateLimits.Mail)
            .WithSummary("Asks for a new address, which a link sent to it confirms, once the reader re-authenticated.");
        account.MapPost("/password", (ChangePasswordRequest request, PasswordsHandler handler, ClaimsPrincipal user) => handler.ChangeAsync(request, user))
            .WithSummary("Changes the password, or chooses one, once the reader re-authenticated, and ends the other sessions.");
        account.MapDelete("/logins/google", (ClosingHandler handler, ClaimsPrincipal user) => handler.UnlinkGoogleAsync(user))
            .WithSummary("Unlinks Google, never down to no way in.");
        account.MapGet("/export", (ClosingHandler handler, ClaimsPrincipal user, CancellationToken ct) => handler.ExportAsync(user, ct))
            .WithSummary("Everything the account keeps, as a JSON file.");
        account.MapDelete("/", ([FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] DeleteAccountRequest? request, ClosingHandler handler, ClaimsPrincipal user, CancellationToken ct) =>
                handler.DeleteAsync(request, user, ct))
            .WithSummary("Deletes the account and everything it keeps, for good, once the reader re-authenticated.");

        return endpoints;
    }
}
