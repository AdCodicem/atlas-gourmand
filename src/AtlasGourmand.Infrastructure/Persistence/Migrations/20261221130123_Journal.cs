using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AtlasGourmand.Infrastructure.Persistence.Migrations;

/// <inheritdoc />
public partial class _20261221130123_Journal : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "favorites",
            schema: "journal",
            columns: table => new
            {
                owner = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                recipe_id = table.Column<string>(type: "varchar(100)", unicode: false, maxLength: 100, nullable: false),
                kept_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                created_by = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                modified_by = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                modified_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_favorites", x => new { x.owner, x.recipe_id });
            });

        migrationBuilder.CreateTable(
            name: "journals",
            schema: "journal",
            columns: table => new
            {
                owner = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                prefs = table.Column<string>(type: "json", nullable: true),
                display = table.Column<string>(type: "json", nullable: true),
                choices = table.Column<string>(type: "json", nullable: false),
                history = table.Column<string>(type: "json", nullable: false),
                seen_labels = table.Column<string>(type: "json", nullable: false),
                basket = table.Column<string>(type: "json", nullable: false),
                @checked = table.Column<string>(name: "checked", type: "json", nullable: false),
                layouts = table.Column<string>(type: "json", nullable: false),
                created_by = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                modified_by = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                modified_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                row_version = table.Column<byte[]>(type: "rowversion", rowVersion: true, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_journals", x => x.owner);
            });

        migrationBuilder.CreateTable(
            name: "operations",
            schema: "journal",
            columns: table => new
            {
                owner = table.Column<string>(type: "varchar(255)", unicode: false, maxLength: 255, nullable: false),
                id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                applied_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                result = table.Column<string>(type: "nvarchar(max)", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_operations", x => new { x.owner, x.id });
            });

        migrationBuilder.CreateIndex(
            name: "IX_operations_applied_at",
            schema: "journal",
            table: "operations",
            column: "applied_at");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "favorites",
            schema: "journal");

        migrationBuilder.DropTable(
            name: "journals",
            schema: "journal");

        migrationBuilder.DropTable(
            name: "operations",
            schema: "journal");
    }
}
