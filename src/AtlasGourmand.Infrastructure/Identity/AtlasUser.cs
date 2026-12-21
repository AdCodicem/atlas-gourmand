using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Infrastructure.Identity;

/// <summary>
/// A reader's account (ADR 0005): Identity's user, its user name the address, plus what the journal
/// knows of the reader — the name it calls them, their passport photo, the language its emails
/// speak. Its <c>Id</c> is the journal's <c>UserId</c>.
/// </summary>
public sealed class AtlasUser : IdentityUser
{
    /// <summary>The longest name the journal keeps.</summary>
    public const int NameMaxLength = 60;

    /// <summary>The largest passport photo kept, in bytes.</summary>
    public const int PhotoMaxBytes = 100 * 1024;

    /// <summary>The reader's first name or nickname: what the journal calls them; nobody else sees it.</summary>
    public string Name { get; set; } = "";

    /// <summary>The language the journal's emails speak (<c>fr</c> or <c>en</c>): the last one the reader used.</summary>
    public string Language { get; set; } = "fr";

    /// <summary>When the account was opened.</summary>
    public DateTimeOffset Since { get; set; }

    /// <summary>When the password last changed; <see langword="null"/> without a password.</summary>
    public DateTimeOffset? PasswordChangedAt { get; set; }

    /// <summary>A new address waiting for its confirmation; the current one stays in force meanwhile.</summary>
    public string? PendingEmail { get; set; }

    /// <summary>The passport photo, JPEG or WebP, <see cref="PhotoMaxBytes"/> at most.</summary>
    public byte[]? Photo { get; set; }

    /// <summary>The photo's media type: <c>image/jpeg</c> or <c>image/webp</c>.</summary>
    public string? PhotoType { get; set; }
}
