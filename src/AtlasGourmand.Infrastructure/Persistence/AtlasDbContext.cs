using AdCodicem.ValueObjects.EntityFrameworkCore;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;

namespace AtlasGourmand.Infrastructure.Persistence;

/// <summary>The backend's database: the readers' journals.</summary>
public sealed class AtlasDbContext(DbContextOptions<AtlasDbContext> options) : DbContext(options)
{
    /// <summary>The stamps earned, one per reader and recipe.</summary>
    public DbSet<Stamp> Stamps => Set<Stamp>();

    /// <summary>
    /// The provider's options, shared by the host and the design-time factory: the compatibility
    /// level of a new Azure SQL database (SQL Server 2025's, which the local container runs too),
    /// so the journal's JSON columns are the native <c>json</c> type.
    /// </summary>
    internal static void ConfigureAzureSql(AzureSqlDbContextOptionsBuilder options) =>
        options.UseCompatibilityLevel(170);

    /// <inheritdoc />
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder) =>
        configurationBuilder.ConfigureValueObjects(typeof(UserId).Assembly);

    /// <inheritdoc />
    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AtlasDbContext).Assembly);
}
