using AtlasGourmand.Domain.Journal;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AtlasGourmand.Infrastructure.Persistence.Configurations;

internal sealed class StampConfiguration : IEntityTypeConfiguration<Stamp>
{
    public void Configure(EntityTypeBuilder<Stamp> builder)
    {
        builder.ToTable("stamps", "journal");
        builder.HasKey(stamp => new { stamp.Owner, stamp.Recipe });
        builder.Property(stamp => stamp.Owner).HasColumnName("owner");
        builder.Property(stamp => stamp.Recipe).HasColumnName("recipe_id");
        builder.Property(stamp => stamp.FirstStampedAt).HasColumnName("first_stamped_at");
        builder.Property(stamp => stamp.Times).HasColumnName("times");
        builder.Property(stamp => stamp.CreatedBy).HasColumnName("created_by");
        builder.Property(stamp => stamp.CreatedAt).HasColumnName("created_at");
        builder.Property(stamp => stamp.ModifiedBy).HasColumnName("modified_by");
        builder.Property(stamp => stamp.ModifiedAt).HasColumnName("modified_at");
        // Two devices recording the same stamp at once can't lose a count.
        builder.Property<byte[]>("RowVersion").HasColumnName("row_version").IsRowVersion();
    }
}
