using AdCodicem.ValueObjects.EntityFrameworkCore;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;

namespace AtlasGourmand.Infrastructure.Persistence;

/// <summary>
/// The backend's database: the readers' accounts (ASP.NET Core Identity, schema <c>identity</c>),
/// the Data Protection keys that sign their sessions, and their journals (schema <c>journal</c>).
/// </summary>
public sealed class AtlasDbContext(DbContextOptions<AtlasDbContext> options)
    : IdentityUserContext<AtlasUser>(options), IDataProtectionKeyContext
{
    /// <summary>The schema of the accounts and the Data Protection keys.</summary>
    public const string IdentitySchema = "identity";

    /// <summary>The stamps earned, one per reader and recipe.</summary>
    public DbSet<Stamp> Stamps => Set<Stamp>();

    /// <summary>The recipes kept with their bookmark, one per reader and recipe.</summary>
    public DbSet<Favorite> Favorites => Set<Favorite>();

    /// <summary>The rest of each reader's journal, one row per reader.</summary>
    public DbSet<ReaderJournal> Journals => Set<ReaderJournal>();

    /// <summary>The journal writes already applied, by operation id.</summary>
    public DbSet<ProcessedOperation> Operations => Set<ProcessedOperation>();

    /// <inheritdoc />
    public DbSet<DataProtectionKey> DataProtectionKeys => Set<DataProtectionKey>();

    /// <summary>
    /// The provider's options, shared by the host and the design-time factory: the compatibility
    /// level of a new Azure SQL database (SQL Server 2025's, which the local container runs too),
    /// so the journal's JSON columns are the native <c>json</c> type.
    /// </summary>
    internal static void ConfigureAzureSql(AzureSqlDbContextOptionsBuilder options) =>
        options
            .UseCompatibilityLevel(170)
            // A paused database refuses connections for up to a minute while it resumes (ADR 0020).
            // Asked again every five seconds at most, for a minute and a half: the default doubles
            // its waits up to thirty seconds, and would see the database back that much too late.
            .EnableRetryOnFailure(maxRetryCount: 20, maxRetryDelay: TimeSpan.FromSeconds(5), errorNumbersToAdd: null);

    /// <inheritdoc />
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder) =>
        configurationBuilder.ConfigureValueObjects(typeof(UserId).Assembly);

    /// <inheritdoc />
    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(typeof(AtlasDbContext).Assembly);

        // Identity's tables and the keys apart from the journal: what signs a reader in, not what they keep.
        foreach (var entity in builder.Model.GetEntityTypes())
        {
            if (entity.GetSchema() is null)
            {
                entity.SetSchema(IdentitySchema);
            }
        }
    }
}
