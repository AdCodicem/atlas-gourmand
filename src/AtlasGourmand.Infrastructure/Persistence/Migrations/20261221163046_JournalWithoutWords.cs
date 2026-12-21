using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AtlasGourmand.Infrastructure.Persistence.Migrations;

/// <summary>
/// The basket and the stores' layouts without words (M07, #196): what the stored rows hold of
/// the mockup's words is dropped — a line keeps its ref and its amounts, its notes (words until
/// now, keys from M07) emptied; a layout keeps its codes, its name and kind gone, and only the
/// content's three stores stay.
/// </summary>
public partial class _20261221163046_JournalWithoutWords : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            UPDATE journal.journals SET
                basket = ISNULL((
                    SELECT line.ref, JSON_QUERY(ISNULL(line.amounts, '[]')) AS amounts, JSON_QUERY('[]') AS notes
                    FROM OPENJSON(basket) WITH (ref nvarchar(64) '$.ref', amounts nvarchar(max) '$.amounts' AS JSON) AS line
                    FOR JSON PATH), '[]'),
                layouts = ISNULL((
                    SELECT JSON_OBJECTAGG(store.[key]: JSON_OBJECT(
                        'id': store.[key],
                        'order': JSON_QUERY(ISNULL(JSON_QUERY(store.[value], '$.order'), '[]')),
                        'hidden': JSON_QUERY(ISNULL(JSON_QUERY(store.[value], '$.hidden'), '[]')),
                        'moves': JSON_QUERY(ISNULL(JSON_QUERY(store.[value], '$.moves'), '{}')),
                        'lineOrder': JSON_QUERY(ISNULL(JSON_QUERY(store.[value], '$.lineOrder'), '{}')),
                        'zoneOrder': JSON_QUERY(ISNULL(JSON_QUERY(store.[value], '$.zoneOrder'), '[]'))))
                    FROM OPENJSON(layouts) AS store
                    WHERE store.[key] IN ('supermarket', 'market', 'asian-grocery')), '{}');
            """);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // The words dropped don't come back: the pantry and the content write them again on read.
    }
}
