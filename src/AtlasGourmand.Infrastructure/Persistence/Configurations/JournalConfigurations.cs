using System.Text.Json;
using AtlasGourmand.Domain.Journal;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AtlasGourmand.Infrastructure.Persistence.Configurations;

internal sealed class FavoriteConfiguration : IEntityTypeConfiguration<Favorite>
{
    public void Configure(EntityTypeBuilder<Favorite> builder)
    {
        builder.ToTable("favorites", "journal");
        builder.HasKey(favorite => new { favorite.Owner, favorite.Recipe });
        builder.Property(favorite => favorite.Owner).HasColumnName("owner");
        builder.Property(favorite => favorite.Recipe).HasColumnName("recipe_id");
        builder.Property(favorite => favorite.KeptAt).HasColumnName("kept_at");
        builder.Property(favorite => favorite.CreatedBy).HasColumnName("created_by");
        builder.Property(favorite => favorite.CreatedAt).HasColumnName("created_at");
        builder.Property(favorite => favorite.ModifiedBy).HasColumnName("modified_by");
        builder.Property(favorite => favorite.ModifiedAt).HasColumnName("modified_at");
    }
}

/// <summary>
/// The journal's free-form parts as native <c>json</c> columns (ADR 0007), each written whole:
/// a part changes by being replaced, so comparing the serialized JSON tells what changed.
/// </summary>
internal sealed class ReaderJournalConfiguration : IEntityTypeConfiguration<ReaderJournal>
{
    private static readonly JsonSerializerOptions s_json = JsonSerializerOptions.Web;

    public void Configure(EntityTypeBuilder<ReaderJournal> builder)
    {
        builder.ToTable("journals", "journal");
        builder.HasKey(journal => journal.Owner);
        builder.Property(journal => journal.Owner).HasColumnName("owner");
        Json(builder.Property(journal => journal.Prefs), "prefs");
        Json(builder.Property(journal => journal.Display), "display");
        Json(builder.Property(journal => journal.Choices), "choices");
        Json(builder.Property(journal => journal.History), "history");
        Json(builder.Property(journal => journal.SeenLabels), "seen_labels");
        Json(builder.Property(journal => journal.Basket), "basket");
        Json(builder.Property(journal => journal.Checked), "checked");
        Json(builder.Property(journal => journal.Layouts), "layouts");
        builder.Property(journal => journal.CreatedBy).HasColumnName("created_by");
        builder.Property(journal => journal.CreatedAt).HasColumnName("created_at");
        builder.Property(journal => journal.ModifiedBy).HasColumnName("modified_by");
        builder.Property(journal => journal.ModifiedAt).HasColumnName("modified_at");
        // Two writes on one journal at once: the second is retried on the first's result.
        builder.Property<byte[]>("RowVersion").HasColumnName("row_version").IsRowVersion();
    }

    private static void Json<T>(PropertyBuilder<T> property, string column)
    {
        property.HasColumnName(column)
            .HasColumnType("json")
            .HasConversion(
                value => JsonSerializer.Serialize(value, s_json),
                json => JsonSerializer.Deserialize<T>(json, s_json)!,
                new ValueComparer<T>(
                    (a, b) => JsonSerializer.Serialize(a, s_json) == JsonSerializer.Serialize(b, s_json),
                    value => JsonSerializer.Serialize(value, s_json).GetHashCode(StringComparison.Ordinal),
                    value => value));
    }
}

internal sealed class ProcessedOperationConfiguration : IEntityTypeConfiguration<ProcessedOperation>
{
    public void Configure(EntityTypeBuilder<ProcessedOperation> builder)
    {
        builder.ToTable("operations", "journal");
        builder.HasKey(operation => new { operation.Owner, operation.Id });
        builder.Property(operation => operation.Owner).HasColumnName("owner").HasMaxLength(255).IsUnicode(false);
        builder.Property(operation => operation.Id).HasColumnName("id");
        builder.Property(operation => operation.AppliedAt).HasColumnName("applied_at");
        builder.Property(operation => operation.Result).HasColumnName("result");
        builder.HasIndex(operation => operation.AppliedAt);
    }
}
