using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace AtlasGourmand.Infrastructure.Persistence;

/// <summary>
/// Lets <c>dotnet ef migrations add</c> build the model without a running host or database:
/// generating a migration never connects.
/// </summary>
internal sealed class AtlasDbContextFactory : IDesignTimeDbContextFactory<AtlasDbContext>
{
    public AtlasDbContext CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<AtlasDbContext>()
            .UseAzureSql("Server=localhost;Database=atlasdb", AtlasDbContext.ConfigureAzureSql)
            .Options);
}
