namespace AtlasGourmand.Api.Security;

/// <summary>
/// The accounts' security events (ASVS 5.0 V16.3: authentication and sensitive changes logged,
/// with what an investigation needs and nothing it mustn't keep). Each carries a stable event id,
/// the reader's id and never an address, a password, a code or a token; the client address is the
/// request's, which the ingress's forwarded headers give.
/// </summary>
internal sealed partial class SecurityLog(ILogger<SecurityLog> logger, IHttpContextAccessor http)
{
    private string Client => http.HttpContext?.Connection.RemoteIpAddress?.ToString() ?? "unknown";

    public void SignedIn(string user, string method) => LogSignedIn(logger, user, method, Client);

    public void SignInFailed(string? user) => LogSignInFailed(logger, user ?? "unknown", Client);

    public void LockedOut(string user) => LogLockedOut(logger, user, Client);

    public void PasswordReset(string user) => LogPasswordReset(logger, user, Client);

    public void PasswordChanged(string user) => LogPasswordChanged(logger, user, Client);

    public void EmailChangeAsked(string user) => LogEmailChangeAsked(logger, user, Client);

    public void EmailChanged(string user) => LogEmailChanged(logger, user, Client);

    public void GoogleUnlinked(string user) => LogGoogleUnlinked(logger, user, Client);

    public void GoogleLinked(string user) => LogGoogleLinked(logger, user, Client);

    public void Exported(string user) => LogExported(logger, user, Client);

    public void Deleted(string user) => LogDeleted(logger, user, Client);

    public void RobotRefused(string path) => LogRobotRefused(logger, path, Client);

    [LoggerMessage(EventId = 1001, Level = LogLevel.Information, Message = "Reader {User} signed in ({Method}) from {Client}")]
    private static partial void LogSignedIn(ILogger logger, string user, string method, string client);

    [LoggerMessage(EventId = 1002, Level = LogLevel.Warning, Message = "A sign-in failed for reader {User} from {Client}")]
    private static partial void LogSignInFailed(ILogger logger, string user, string client);

    [LoggerMessage(EventId = 1003, Level = LogLevel.Warning, Message = "Reader {User} is locked out after repeated failures, from {Client}")]
    private static partial void LogLockedOut(ILogger logger, string user, string client);

    [LoggerMessage(EventId = 1004, Level = LogLevel.Information, Message = "Reader {User} chose a new password from a reset link, from {Client}")]
    private static partial void LogPasswordReset(ILogger logger, string user, string client);

    [LoggerMessage(EventId = 1005, Level = LogLevel.Information, Message = "Reader {User} changed their password, from {Client}")]
    private static partial void LogPasswordChanged(ILogger logger, string user, string client);

    [LoggerMessage(EventId = 1006, Level = LogLevel.Information, Message = "Reader {User} asked for a new address, from {Client}")]
    private static partial void LogEmailChangeAsked(ILogger logger, string user, string client);

    [LoggerMessage(EventId = 1007, Level = LogLevel.Information, Message = "Reader {User} confirmed a new address, from {Client}")]
    private static partial void LogEmailChanged(ILogger logger, string user, string client);

    [LoggerMessage(EventId = 1008, Level = LogLevel.Information, Message = "Reader {User} unlinked Google, from {Client}")]
    private static partial void LogGoogleUnlinked(ILogger logger, string user, string client);

    [LoggerMessage(EventId = 1009, Level = LogLevel.Information, Message = "Reader {User} exported their journal, from {Client}")]
    private static partial void LogExported(ILogger logger, string user, string client);

    [LoggerMessage(EventId = 1010, Level = LogLevel.Information, Message = "Reader {User} deleted their account, from {Client}")]
    private static partial void LogDeleted(ILogger logger, string user, string client);

    [LoggerMessage(EventId = 1011, Level = LogLevel.Warning, Message = "A form sent to {Path} didn't pass the check for robots, from {Client}")]
    private static partial void LogRobotRefused(ILogger logger, string path, string client);

    [LoggerMessage(EventId = 1012, Level = LogLevel.Information, Message = "Reader {User} linked Google, from {Client}")]
    private static partial void LogGoogleLinked(ILogger logger, string user, string client);
}
