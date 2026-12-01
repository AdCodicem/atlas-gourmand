using AdCodicem.ValueObjects.EntityFrameworkCore;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Infrastructure.Persistence;

/// <summary>The backend's database: the readers' journals.</summary>
public sealed class AtlasDbContext(DbContextOptions<AtlasDbContext> options) : DbContext(options)
{
    /// <summary>The stamps earned, one per reader and recipe.</summary>
    public DbSet<Stamp> Stamps => Set<Stamp>();

    /// <inheritdoc />
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder) =>
        configurationBuilder.ConfigureValueObjects(typeof(UserId).Assembly);

    /// <inheritdoc />
    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AtlasDbContext).Assembly);
}
