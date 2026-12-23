namespace AtlasGourmand.Api.Mail;

/// <summary>The four messages the accounts send (ADR 0021).</summary>
public enum JournalMailKind
{
    /// <summary>The link that confirms an address, at sign-up or for a new address.</summary>
    ConfirmAddress,

    /// <summary>Someone tried to open a journal with an address that already has one.</summary>
    SignUpAttempt,

    /// <summary>The link that chooses a new password.</summary>
    ResetPassword,

    /// <summary>To the old address, once a new one is confirmed.</summary>
    AddressChanged,
}

/// <summary>One message: who, in which language, and the link it carries (none for a notice).</summary>
/// <param name="To">The address it goes to.</param>
/// <param name="Language"><c>fr</c> or <c>en</c>.</param>
/// <param name="Kind">Which message.</param>
/// <param name="Link">The page of the site it leads to, absolute.</param>
public sealed record JournalMail(string To, string Language, JournalMailKind Kind, Uri? Link);

/// <summary>Sends the journal's emails: Scaleway in production, an outbox locally and in the tests.</summary>
public interface IJournalMailer
{
    /// <summary>
    /// Sends one message. A failure is logged, never thrown: the reader's answer is the same
    /// whatever happens, so that it says nothing of an account.
    /// </summary>
    Task SendAsync(JournalMail mail, CancellationToken cancellationToken);
}
