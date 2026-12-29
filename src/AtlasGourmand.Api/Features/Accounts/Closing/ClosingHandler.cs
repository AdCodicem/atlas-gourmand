using AtlasGourmand.Api.Security;
using System.Security.Claims;
using System.Text.Json;
using AtlasGourmand.Api.Features.Journal.GetJournal;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Infrastructure.Identity;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Api.Features.Accounts.Closing;

/// <summary>The current password, which deleting an account that has one asks for.</summary>
public sealed record DeleteAccountRequest(string? Current);

/// <summary>Everything the account keeps, to take away: « Ton compte › Tes données ».</summary>
public sealed record AccountExport(AccountExportAccount Account, JournalResponse Journal);

/// <summary>The account's part of an export: never its password nor its security stamp.</summary>
/// <param name="PendingEmail">A new address waiting for its link.</param>
/// <param name="Photo">The passport photo, as a <c>data:</c> URL.</param>
public sealed record AccountExportAccount(
    string Name,
    string Email,
    string? PendingEmail,
    string Language,
    DateTimeOffset Since,
    bool HasPassword,
    bool Google,
    bool HasPhoto,
    string? Photo);

/// <summary>Unlinking Google, the export, and deleting the account for good.</summary>
internal sealed class ClosingHandler(UserManager<AtlasUser> users, SignInManager<AtlasUser> signIn, AtlasDbContext db, SecurityLog log, Reauthentication reauthentication)
{
    public async Task<Results<Ok<AccountResponse>, ProblemHttpResult, UnauthorizedHttpResult>> UnlinkGoogleAsync(ClaimsPrincipal principal)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        var logins = await users.GetLoginsAsync(user);
        if (logins.FirstOrDefault(login => login.LoginProvider == GoogleSignIn.Scheme) is not { } google)
        {
            return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
        }

        // Never down to no way in: an account opened through Google alone chooses a password first.
        if (user.PasswordHash is null)
        {
            return AccountProblems.Of(AccountProblems.LastMethod, StatusCodes.Status409Conflict);
        }

        await users.RemoveLoginAsync(user, google.LoginProvider, google.ProviderKey);
        log.GoogleUnlinked(user.Id);
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }

    public async Task<Results<FileContentHttpResult, UnauthorizedHttpResult>> ExportAsync(ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        var journal = await GetJournalHandler.ReadAsync(db, UserId.Create(user.Id), cancellationToken);
        var account = await AccountResponse.OfAsync(user, users);
        var export = new AccountExport(
            new AccountExportAccount(account.Name, account.Email, account.PendingEmail, account.Language, account.Since,
                account.HasPassword, account.Google, account.Photo is not null, account.Photo),
            journal);
        var bytes = JsonSerializer.SerializeToUtf8Bytes(export, JsonSerializerOptions.Web);
        log.Exported(user.Id);
        return TypedResults.File(bytes, "application/json", "atlas-gourmand-journal.json");
    }

    /// <summary>The account and everything it keeps leave the database, at once and for good.</summary>
    public async Task<Results<NoContent, ProblemHttpResult, UnauthorizedHttpResult>> DeleteAsync(DeleteAccountRequest? request, ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        // For good: deleting asks who is asking.
        if (await reauthentication.CheckAsync(user, principal, request?.Current) is { } refused)
        {
            return refused;
        }

        // One transaction: a failure halfway leaves the account whole, never a journal without its
        // reader or a reader without part of their journal.
        var owner = UserId.Create(user.Id);
        var strategy = db.Database.CreateExecutionStrategy();
        await strategy.ExecuteAsync(async () =>
        {
            await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
            await db.Stamps.Where(stamp => stamp.Owner == owner).ExecuteDeleteAsync(cancellationToken);
            await db.Favorites.Where(favorite => favorite.Owner == owner).ExecuteDeleteAsync(cancellationToken);
            await db.Journals.Where(journal => journal.Owner == owner).ExecuteDeleteAsync(cancellationToken);
            await db.Operations.Where(operation => operation.Owner == user.Id).ExecuteDeleteAsync(cancellationToken);
            var deleted = await users.DeleteAsync(user);
            if (!deleted.Succeeded)
            {
                throw new InvalidOperationException("The account could not be deleted.");
            }

            await transaction.CommitAsync(cancellationToken);
        });
        await signIn.SignOutAsync();
        log.Deleted(user.Id);
        return TypedResults.NoContent();
    }
}
