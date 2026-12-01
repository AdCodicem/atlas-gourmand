using AtlasGourmand.Api.Features.Journal.GetJournal;
using AtlasGourmand.Api.Features.Journal.RecordStamp;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Api.Features.Journal;

/// <summary>The reader's journal: <c>/journal</c>.</summary>
internal static class JournalEndpoints
{
    public const string RateLimitPolicy = "journal";

    public static IServiceCollection AddJournal(this IServiceCollection services) => services
        .AddScoped<GetJournalHandler>()
        .AddScoped<RecordStampHandler>();

    public static IEndpointRouteBuilder MapJournal(this IEndpointRouteBuilder endpoints)
    {
        var journal = endpoints.MapGroup("/journal")
            .WithTags("Journal")
            .RequireRateLimiting(RateLimitPolicy);

        journal.MapGet("/", GetAsync)
            .WithName("GetJournal")
            .WithSummary("The signed-in reader's journal.");

        journal.MapPost("/stamps", RecordAsync)
            .WithName("RecordStamp")
            .WithSummary("Records a recipe the reader has cooked: its stamp, or one more time.");

        return endpoints;
    }

    private static async Task<Ok<JournalResponse>> GetAsync(
        GetJournalHandler handler,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await handler.HandleAsync(cancellationToken));

    private static async Task<Results<Created<StampResponse>, Ok<StampResponse>, ProblemHttpResult>> RecordAsync(
        RecordStampRequest request,
        RecordStampHandler handler,
        CancellationToken cancellationToken)
    {
        try
        {
            var (outcome, stamp) = await handler.HandleAsync(request, cancellationToken);
            return outcome switch
            {
                RecordStampOutcome.Earned => TypedResults.Created("/journal", stamp),
                RecordStampOutcome.CountedAgain => TypedResults.Ok(stamp),
                _ => TypedResults.Problem(
                    title: "The cooking time lies in the future.",
                    statusCode: StatusCodes.Status400BadRequest),
            };
        }
        catch (DbUpdateException)
        {
            // Two devices recorded the same stamp at the same moment: the client sends it again.
            return TypedResults.Problem(
                title: "The journal changed meanwhile; send the stamp again.",
                statusCode: StatusCodes.Status409Conflict);
        }
    }
}
