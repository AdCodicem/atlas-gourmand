using System.Collections.Concurrent;

namespace AtlasGourmand.Api.Mail;

/// <summary>
/// Keeps the messages instead of sending them: the local stack and the tests read them back
/// (<c>GET /dev/outbox</c>, outside production only) to follow their links.
/// </summary>
public sealed partial class OutboxMailer(ILogger<OutboxMailer> logger) : IJournalMailer
{
    private readonly ConcurrentQueue<JournalMail> _sent = new();

    /// <summary>Every message kept, oldest first.</summary>
    public IReadOnlyCollection<JournalMail> Sent => _sent;

    /// <inheritdoc />
    public Task SendAsync(JournalMail mail, CancellationToken cancellationToken)
    {
        _sent.Enqueue(mail);
        LogKept(logger, mail.Kind, mail.Link);
        return Task.CompletedTask;
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "Mail {Kind} kept in the outbox: {Link}")]
    private static partial void LogKept(ILogger logger, JournalMailKind kind, Uri? link);
}
