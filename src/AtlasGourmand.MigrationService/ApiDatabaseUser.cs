using System.Text.RegularExpressions;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.MigrationService;

/// <summary>
/// The API's database user in Azure SQL (ADR 0020): its managed identity, named by its client id —
/// no directory lookup, so the server needs no right to read Microsoft Entra ID —, reading and
/// writing the tables, never changing them. Configured in production only
/// (<c>Database:ApiUser:Name</c> and <c>ClientId</c>); the local stack and the tests connect as
/// the server's own login.
/// </summary>
internal sealed partial class ApiDatabaseUser
{
    /// <summary>The configuration section.</summary>
    public const string Section = "Database:ApiUser";

    /// <summary>The user's name, the identity's: letters, digits, hyphens and underscores.</summary>
    public string Name { get; set; } = "";

    /// <summary>The managed identity's client id, the user's SID.</summary>
    public Guid ClientId { get; set; }

    /// <summary>Whether a user is configured at all.</summary>
    public bool IsSet => Name.Length > 0 || ClientId != Guid.Empty;

    /// <summary>
    /// Creates the user when missing and gives it the reader's and the writer's roles; run again,
    /// changes nothing. The name is checked, then quoted by the server (<c>QUOTENAME</c>); the SID
    /// is the client id's 16 bytes, as Azure SQL reads a service principal's.
    /// </summary>
    public async Task EnsureAsync(AtlasDbContext db, CancellationToken cancellationToken)
    {
        if (!SafeName().IsMatch(Name) || ClientId == Guid.Empty)
        {
            throw new InvalidOperationException($"{Section} needs a Name (letters, digits, '-', '_') and a ClientId.");
        }

        var name = Name;
        var clientId = ClientId;
        await db.Database.ExecuteSqlAsync(
            $"""
            DECLARE @user sysname = {name};
            DECLARE @sid varbinary(16) = CONVERT(varbinary(16), {clientId});
            DECLARE @sql nvarchar(max);
            IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = @user)
            BEGIN
                SET @sql = N'CREATE USER ' + QUOTENAME(@user) + N' WITH SID = ' + CONVERT(nvarchar(64), @sid, 1) + N', TYPE = E';
                EXEC sp_executesql @sql;
            END
            SET @sql = N'ALTER ROLE db_datareader ADD MEMBER ' + QUOTENAME(@user) + N'; ALTER ROLE db_datawriter ADD MEMBER ' + QUOTENAME(@user);
            EXEC sp_executesql @sql;
            """,
            cancellationToken);
    }

    [GeneratedRegex("^[A-Za-z0-9_-]{1,128}$")]
    private static partial Regex SafeName();
}
