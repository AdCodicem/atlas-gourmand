using AtlasGourmand.Infrastructure.Persistence;
using AwesomeAssertions;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace AtlasGourmand.Api.IntegrationTests.Journal;

/// <summary>The migrations run over rows an earlier version wrote.</summary>
public sealed class JournalMigrationTests(ApiFactory api) : IClassFixture<ApiFactory>
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Fact]
    public async Task The_words_a_basket_and_a_layout_held_should_be_dropped()
    {
        var connection = api.ConnectionStringFor("wordsdb");
        await using var db = new AtlasDbContext(new DbContextOptionsBuilder<AtlasDbContext>().UseSqlServer(connection).Options);
        var migrator = db.GetService<IMigrator>();
        await migrator.MigrateAsync("20261221130123_Journal", Ct);
        await using var sql = new SqlConnection(connection);
        await sql.OpenAsync(Ct);
        await using (var write = new SqlCommand("""
            INSERT journal.journals (owner, choices, history, seen_labels, basket, [checked], layouts, created_by, created_at, modified_by, modified_at)
            VALUES ('lou', '{}', '{}', '[]',
                '[{"ref":"beef-shank","name":"gîte de bœuf","aisle":"meat","amounts":[{"qty":300,"unit":"g"}],"notes":["bien rouge"]},{"ref":"lime","amounts":[{"qty":2,"unit":""}],"notes":[]}]',
                '["lime"]',
                '{"supermarket":{"id":"supermarket","name":"Mon super","kind":"classic","order":["produce"],"hidden":[],"moves":{"lime":"produce"},"lineOrder":{"produce":["lime"]},"zoneOrder":["east-asia"]},"corner-shop":{"id":"corner-shop","name":"L''épicerie"}}',
                'lou', SYSDATETIMEOFFSET(), 'lou', SYSDATETIMEOFFSET()),
                ('sam', '{}', '{}', '[]', '[]', '[]', '{}', 'sam', SYSDATETIMEOFFSET(), 'sam', SYSDATETIMEOFFSET())
            """, sql))
        {
            await write.ExecuteNonQueryAsync(Ct);
        }

        await migrator.MigrateAsync(cancellationToken: Ct);

        await using var read = new SqlCommand("SELECT CAST(basket AS nvarchar(max)), CAST(layouts AS nvarchar(max)) FROM journal.journals ORDER BY owner", sql);
        await using var rows = await read.ExecuteReaderAsync(Ct);
        (await rows.ReadAsync(Ct)).Should().BeTrue();
        rows.GetString(0).Should().Be("""[{"ref":"beef-shank","amounts":[{"qty":300,"unit":"g"}],"notes":[]},{"ref":"lime","amounts":[{"qty":2,"unit":""}],"notes":[]}]""");
        rows.GetString(1).Should().Be("""{"supermarket":{"id":"supermarket","order":["produce"],"hidden":[],"moves":{"lime":"produce"},"lineOrder":{"produce":["lime"]},"zoneOrder":["east-asia"]}}""");
        (await rows.ReadAsync(Ct)).Should().BeTrue();
        rows.GetString(0).Should().Be("[]");
        rows.GetString(1).Should().Be("{}");
    }
}
