using System.Security.Claims;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Api.Features.Accounts.Profile;

/// <summary>The name the journal calls the reader.</summary>
public sealed record RenameRequest(string? Name);

/// <summary>A passport photo, as a <c>data:</c> URL the browser resized (JPEG or WebP, 100 KB at most).</summary>
public sealed record PhotoRequest(string? Photo);

/// <summary>« Ton compte »'s first section: who keeps this journal.</summary>
internal sealed class ProfileHandler(UserManager<AtlasUser> users)
{
    private static readonly Dictionary<string, byte[][]> s_signatures = new()
    {
        ["image/jpeg"] = [[0xFF, 0xD8, 0xFF]],
        ["image/webp"] = [[0x52, 0x49, 0x46, 0x46]],
    };

    public async Task<Results<Ok<AccountResponse>, UnauthorizedHttpResult>> GetAsync(ClaimsPrincipal principal) =>
        await users.GetUserAsync(principal) is { } user
            ? TypedResults.Ok(await AccountResponse.OfAsync(user, users))
            : TypedResults.Unauthorized();

    public async Task<Results<Ok<AccountResponse>, ProblemHttpResult, UnauthorizedHttpResult>> RenameAsync(RenameRequest request, ClaimsPrincipal principal)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        if (AccountRules.Name(request.Name) is not { } name)
        {
            return AccountProblems.Of(AccountProblems.NameMissing);
        }

        user.Name = name;
        await users.UpdateAsync(user);
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }

    public async Task<Results<Ok<AccountResponse>, ProblemHttpResult, UnauthorizedHttpResult>> SetPhotoAsync(PhotoRequest request, ClaimsPrincipal principal)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        if (Decode(request.Photo) is not var (type, bytes))
        {
            return AccountProblems.Of(AccountProblems.PhotoInvalid);
        }

        user.Photo = bytes;
        user.PhotoType = type;
        await users.UpdateAsync(user);
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }

    public async Task<Results<Ok<AccountResponse>, UnauthorizedHttpResult>> RemovePhotoAsync(ClaimsPrincipal principal)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        user.Photo = null;
        user.PhotoType = null;
        await users.UpdateAsync(user);
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }

    /// <summary>A <c>data:</c> URL's media type and bytes, checked by the bytes themselves; nothing else.</summary>
    internal static (string Type, byte[] Bytes)? Decode(string? dataUrl)
    {
        const string prefix = "data:";
        if (dataUrl is null || !dataUrl.StartsWith(prefix, StringComparison.Ordinal))
        {
            return null;
        }

        var comma = dataUrl.IndexOf(',', StringComparison.Ordinal);
        if (comma < 0 || !dataUrl.AsSpan(prefix.Length, comma - prefix.Length).EndsWith(";base64", StringComparison.Ordinal))
        {
            return null;
        }

        var type = dataUrl[prefix.Length..(comma - ";base64".Length)];
        var payload = dataUrl[(comma + 1)..];
        if (!s_signatures.TryGetValue(type, out var signatures) || payload.Length > AtlasUser.PhotoMaxBytes * 4 / 3 + 4)
        {
            return null;
        }

        byte[] bytes;
        try
        {
            bytes = Convert.FromBase64String(payload);
        }
        catch (FormatException)
        {
            return null;
        }

        var webp = type != "image/webp" || bytes.AsSpan().Length > 12 && bytes.AsSpan(8, 4).SequenceEqual("WEBP"u8);
        return bytes.Length is > 0 and <= AtlasUser.PhotoMaxBytes && webp && signatures.Any(signature => bytes.AsSpan().StartsWith(signature))
            ? (type, bytes)
            : null;
    }
}
