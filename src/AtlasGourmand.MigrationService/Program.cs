using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Infrastructure;
using AtlasGourmand.MigrationService;

// Applies the database migrations once, then exits: the API never migrates at startup, where
// replicas would race and its account would need DDL rights. The AppHost starts the API only
// after this worker completed; a deployment runs it once per release.
var builder = Host.CreateApplicationBuilder(args);

builder.AddServiceDefaults();
builder.AddPersistence();
builder.Services.AddSingleton<ICurrentActor, SystemActor>();
builder.Services.AddHostedService<MigrationWorker>();

builder.Build().Run();
