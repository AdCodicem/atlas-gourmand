using AtlasGourmand.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AtlasGourmand.Infrastructure.Persistence.Configurations;

internal sealed class AtlasUserConfiguration : IEntityTypeConfiguration<AtlasUser>
{
    public void Configure(EntityTypeBuilder<AtlasUser> builder)
    {
        builder.Property(user => user.Name).HasMaxLength(AtlasUser.NameMaxLength);
        builder.Property(user => user.Language).HasMaxLength(2).IsUnicode(false);
        builder.Property(user => user.PendingEmail).HasMaxLength(256);
        builder.Property(user => user.Photo).HasMaxLength(AtlasUser.PhotoMaxBytes);
        builder.Property(user => user.PhotoType).HasMaxLength(20).IsUnicode(false);
        // The sweep of accounts never confirmed reads them by age.
        builder.HasIndex(user => new { user.EmailConfirmed, user.Since });
    }
}
