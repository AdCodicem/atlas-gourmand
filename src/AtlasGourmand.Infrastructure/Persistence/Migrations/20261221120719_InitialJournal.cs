using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AtlasGourmand.Infrastructure.Persistence.Migrations;

/// <inheritdoc />
public partial class _20261221120719_InitialJournal : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(
            name: "journal");

        migrationBuilder.CreateTable(
            name: "stamps",
            schema: "journal",
            columns: table => new
            {
                owner = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                recipe_id = table.Column<string>(type: "varchar(100)", unicode: false, maxLength: 100, nullable: false),
                first_stamped_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                times = table.Column<int>(type: "int", nullable: false),
                created_by = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                modified_by = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                modified_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                row_version = table.Column<byte[]>(type: "rowversion", rowVersion: true, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_stamps", x => new { x.owner, x.recipe_id });
            });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "stamps",
            schema: "journal");
    }
}
