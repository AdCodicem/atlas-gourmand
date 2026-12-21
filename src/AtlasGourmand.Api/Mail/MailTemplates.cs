using System.Net;

namespace AtlasGourmand.Api.Mail;

/// <summary>A message written out: its subject, its plain text and its HTML.</summary>
public sealed record RenderedMail(string Subject, string Text, string Html);

/// <summary>
/// The four messages in French and in English, each sentence whole: plain text beside HTML, no
/// image, no tracking, the one link to the site (ADR 0021).
/// </summary>
public static class MailTemplates
{
    private sealed record Words(string Subject, string Greeting, string Body, string? Action, string Foot);

    private static Words Of(JournalMailKind kind, string language) => (language, kind) switch
    {
        ("en", JournalMailKind.ConfirmAddress) => new(
            "Confirm your address",
            "Hello,",
            "To open your Atlas Gourmand journal at this address, confirm it. The link works once, for a day.",
            "Confirm my address",
            "If you didn’t ask for it, ignore this message: nothing happens without the link."),
        ("en", JournalMailKind.SignUpAttempt) => new(
            "Someone tried to open a journal with your address",
            "Hello,",
            "Someone tried to create an Atlas Gourmand journal with your address, which already has one. If it was you, sign in, or choose a new password from the sign-in page.",
            "Sign in",
            "If it wasn’t you, ignore this message: your journal hasn’t changed."),
        ("en", JournalMailKind.ResetPassword) => new(
            "Choose a new password",
            "Hello,",
            "To choose a new password for your Atlas Gourmand journal, follow this link. It works once, for an hour.",
            "Choose a new password",
            "If you didn’t ask for it, ignore this message: your password hasn’t changed."),
        ("en", JournalMailKind.AddressChanged) => new(
            "Your address has changed",
            "Hello,",
            "Your Atlas Gourmand journal now answers to another address, confirmed from it. This one no longer opens it.",
            null,
            "If you didn’t ask for it, reply to nobody: choose a new password from the sign-in page with your new address, or write to the site through its legal notice."),
        (_, JournalMailKind.ConfirmAddress) => new(
            "Confirme ton adresse",
            "Bonjour,",
            "Pour ouvrir ton carnet Atlas Gourmand à cette adresse, confirme-la. Le lien sert une fois, pendant un jour.",
            "Confirmer mon adresse",
            "Si tu n’as rien demandé, ignore ce message : rien ne se passe sans le lien."),
        (_, JournalMailKind.SignUpAttempt) => new(
            "Quelqu’un a voulu ouvrir un carnet avec ton adresse",
            "Bonjour,",
            "Quelqu’un a voulu créer un carnet Atlas Gourmand avec ton adresse, qui en a déjà un. Si c’était toi, connecte-toi, ou choisis un nouveau mot de passe depuis la page de connexion.",
            "Me connecter",
            "Si ce n’était pas toi, ignore ce message : ton carnet n’a pas changé."),
        (_, JournalMailKind.ResetPassword) => new(
            "Choisis un nouveau mot de passe",
            "Bonjour,",
            "Pour choisir un nouveau mot de passe pour ton carnet Atlas Gourmand, suis ce lien. Il sert une fois, pendant une heure.",
            "Choisir un nouveau mot de passe",
            "Si tu n’as rien demandé, ignore ce message : ton mot de passe n’a pas changé."),
        (_, JournalMailKind.AddressChanged) => new(
            "Ton adresse a changé",
            "Bonjour,",
            "Ton carnet Atlas Gourmand répond désormais à une autre adresse, confirmée depuis celle-ci. Cette adresse ne l’ouvre plus.",
            null,
            "Si tu n’as rien demandé, choisis un nouveau mot de passe depuis la page de connexion avec ta nouvelle adresse, ou écris au site par ses mentions légales."),
        _ => throw new ArgumentOutOfRangeException(nameof(kind), kind, "No such message."),
    };

    /// <summary>The message in its language, its link written in both forms.</summary>
    public static RenderedMail Render(JournalMail mail)
    {
        var words = Of(mail.Kind, mail.Language);
        var link = mail.Link?.AbsoluteUri;
        var lines = new List<string> { words.Greeting, "", words.Body, "" };
        if (link is not null && words.Action is not null)
        {
            // French sets a space before the colon, English none.
            var colon = mail.Language == "en" ? ": " : " : ";
            lines.AddRange([$"{words.Action}{colon}{link}", ""]);
        }

        lines.AddRange([words.Foot, "", "Atlas Gourmand"]);

        static string E(string text) => WebUtility.HtmlEncode(text);
        var button = link is not null && words.Action is not null
            ? $"<p><a href=\"{E(link)}\">{E(words.Action)}</a></p>"
            : "";
        var html = $"<!doctype html><html lang=\"{mail.Language}\"><body>"
            + $"<p>{E(words.Greeting)}</p><p>{E(words.Body)}</p>{button}<p>{E(words.Foot)}</p><p>Atlas Gourmand</p>"
            + "</body></html>";
        return new(words.Subject, string.Join('\n', lines), html);
    }
}
