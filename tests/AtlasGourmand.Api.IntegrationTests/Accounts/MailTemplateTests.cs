using AtlasGourmand.Api.Mail;
using AwesomeAssertions;

namespace AtlasGourmand.Api.IntegrationTests.Accounts;

public sealed class MailTemplateTests
{
    private static readonly Uri s_link = new("https://www.example.test/fr/connexion/confirmation?user=1&code=a&b=<c>");

    [Theory]
    [InlineData("fr", "Confirme ton adresse", "Confirmer mon adresse : ")]
    [InlineData("en", "Confirm your address", "Confirm my address: ")]
    public void Render_should_write_the_message_in_its_language_with_its_link(string language, string subject, string action)
    {
        var mail = MailTemplates.Render(new JournalMail("lou@example.test", language, JournalMailKind.ConfirmAddress, s_link));

        mail.Subject.Should().Be(subject);
        mail.Text.Should().Contain(action + s_link.AbsoluteUri);
        mail.Html.Should().Contain($"lang=\"{language}\"").And.Contain("&amp;code=a").And.NotContain("<c>");
    }

    [Theory]
    [InlineData(JournalMailKind.SignUpAttempt)]
    [InlineData(JournalMailKind.ResetPassword)]
    [InlineData(JournalMailKind.AddressChanged)]
    public void Render_should_write_every_message_in_both_languages(JournalMailKind kind)
    {
        var french = MailTemplates.Render(new JournalMail("lou@example.test", "fr", kind, null));
        var english = MailTemplates.Render(new JournalMail("lou@example.test", "en", kind, null));

        french.Subject.Should().NotBe(english.Subject);
        french.Html.Should().NotContain("<img").And.NotContain("<script");
        english.Text.Should().EndWith("Atlas Gourmand");
    }
}
