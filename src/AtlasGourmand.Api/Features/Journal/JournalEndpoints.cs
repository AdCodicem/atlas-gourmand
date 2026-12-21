using System.Text.Json;
using AtlasGourmand.Api.Features.Journal.GetJournal;
using AtlasGourmand.Api.Features.Journal.MergeJournal;
using AtlasGourmand.Api.Features.Journal.RecordStamp;
using AtlasGourmand.Api.Features.Journal.UpdateJournal;
using AtlasGourmand.Api.Security;
using AtlasGourmand.Domain.Journal;
using AtlasGourmand.Domain.Recipes;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace AtlasGourmand.Api.Features.Journal;

/// <summary>The reader's journal: <c>/journal</c>. Every write carries an operation id (<c>Idempotency-Key</c>).</summary>
internal static class JournalEndpoints
{
    /// <summary>The largest merge a device sends (M06, « The session and the API's contract »).</summary>
    public const long MergeBodyLimit = 256 * 1024;

    public static IServiceCollection AddJournal(this IServiceCollection services) => services
        .AddScoped<JournalWriter>()
        .AddScoped<GetJournalHandler>()
        .AddScoped<RecordStampHandler>()
        .AddScoped<UpdateJournalHandler>()
        .AddScoped<MergeJournalHandler>();

    private static ProblemHttpResult Problem(string code, string title) => TypedResults.Problem(
        title: title,
        statusCode: StatusCodes.Status400BadRequest,
        extensions: new Dictionary<string, object?> { ["code"] = code });

    private static ProblemHttpResult MissingOperation() =>
        Problem("operation-id", $"A journal write carries its operation id in the {JournalWriter.Header} header.");

    private static ProblemHttpResult Invalid() => Problem("journal-invalid", "This part of the journal breaks its rules.");

    private static async Task<Results<NoContent, ProblemHttpResult>> Write(Guid? operation, Func<Guid, Task<Done?>> write) =>
        operation is not { } id || id == Guid.Empty ? MissingOperation()
        : await write(id) is null ? Invalid()
        : TypedResults.NoContent();

    public static IEndpointRouteBuilder MapJournal(this IEndpointRouteBuilder endpoints)
    {
        var journal = endpoints.MapGroup("/journal")
            .WithTags("Journal")
            .RequireRateLimiting(RateLimits.Reader);

        journal.MapGet("/", (GetJournalHandler handler, CancellationToken ct) => handler.HandleAsync(ct))
            .WithName("GetJournal")
            .WithSummary("The signed-in reader's whole journal.");

        journal.MapPost("/stamps", RecordAsync)
            .WithName("RecordStamp")
            .WithSummary("Records a recipe the reader has cooked: its stamp, or one more time.");

        journal.MapPost("/merge", MergeAsync)
            .WithMetadata(new RequestSizeLimitAttribute(MergeBodyLimit))
            .WithName("MergeJournal")
            .WithSummary("Joins the journal a device kept while signed out; once per operation id.");

        journal.MapPut("/favorites/{recipe}", (RecipeId recipe, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.KeepFavoriteAsync(recipe, id, ct)))
            .WithSummary("Keeps a recipe with its bookmark.");
        journal.MapDelete("/favorites/{recipe}", (RecipeId recipe, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.DropFavoriteAsync(recipe, id, ct)))
            .WithSummary("Drops a recipe's bookmark.");
        journal.MapPut("/prefs", (JournalPrefs prefs, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.SetPrefsAsync(prefs, id, ct)))
            .WithSummary("Says « Tes préférences » again, whole.");
        journal.MapPut("/display", (JournalDisplay display, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.SetDisplayAsync(display, id, ct)))
            .WithSummary("Says « Ton affichage » again, whole.");
        journal.MapPut("/choices/{recipe}", (RecipeId recipe, IngredientChoice choice, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.SetChoiceAsync(recipe, choice, id, ct)))
            .WithSummary("Keeps the reader's choice on a recipe.");
        journal.MapDelete("/choices/{recipe}", (RecipeId recipe, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.SetChoiceAsync(recipe, null, id, ct)))
            .WithSummary("Puts a recipe back as the journal writes it.");
        journal.MapPost("/history", (HistoryEvent happened, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.RecordAsync(happened, id, ct)))
            .WithSummary("Records something that happened, the first time: what the labels are computed from.");
        journal.MapPut("/seen-labels", (SeenLabelsRequest request, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.SeeAsync(request, id, ct)))
            .WithSummary("Marks labels seen.");
        journal.MapPut("/basket", (BasketRequest request, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.SetBasketAsync(request, id, ct)))
            .WithSummary("Says the basket and its checks again, whole.");
        journal.MapPut("/layouts/{store}", (string store, JsonElement layout, [FromHeader(Name = JournalWriter.Header)] Guid? operation, UpdateJournalHandler handler, CancellationToken ct) =>
                Write(operation, id => handler.SetLayoutAsync(store, layout, id, ct)))
            .WithSummary("Says a store's arrangement again, whole.");

        return endpoints;
    }

    private static async Task<Results<Created<StampResponse>, Ok<StampResponse>, ProblemHttpResult>> RecordAsync(
        RecordStampRequest request,
        [FromHeader(Name = JournalWriter.Header)] Guid? operation,
        RecordStampHandler handler,
        CancellationToken cancellationToken)
    {
        if (operation is not { } id || id == Guid.Empty)
        {
            return MissingOperation();
        }

        return await handler.HandleAsync(request, id, cancellationToken) switch
        {
            null => TypedResults.Problem(title: "The cooking time lies in the future.", statusCode: StatusCodes.Status400BadRequest),
            { Earned: true, Stamp: var stamp } => TypedResults.Created("/journal", stamp),
            { Stamp: var stamp } => TypedResults.Ok(stamp),
        };
    }

    private static async Task<Results<Ok<MergeResponse>, ProblemHttpResult>> MergeAsync(
        MergeRequest request,
        [FromHeader(Name = JournalWriter.Header)] Guid? operation,
        MergeJournalHandler handler,
        CancellationToken cancellationToken)
    {
        if (operation is not { } id || id == Guid.Empty)
        {
            return MissingOperation();
        }

        return await handler.HandleAsync(request, id, cancellationToken) is { } merged ? TypedResults.Ok(merged) : Invalid();
    }
}
