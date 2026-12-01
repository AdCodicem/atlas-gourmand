// Local development only: one command (`aspire run`) starts PostgreSQL, Keycloak, the migrations,
// the API and the BFF, with their telemetry in the dashboard. In production the services read the
// same standard settings (connection string, OIDC authority, OTEL_* variables) from the platform.
var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres")
    .WithDataVolume()
    .WithPgAdmin();
var db = postgres.AddDatabase("atlasdb");

// Preview package, development only: the services know a standard authority URL, nothing more.
// The realm (clients, the demo reader Lou) is imported from Realms/ on first start; the fixed port
// keeps the redirect URIs and cookies stable.
var keycloak = builder.AddKeycloak("keycloak", port: 8080)
    .WithDataVolume()
    .WithRealmImport("./Realms")
    .WithLifetime(ContainerLifetime.Persistent);
var authority = ReferenceExpression.Create($"{keycloak.GetEndpoint("http")}/realms/atlas-gourmand");

var migrations = builder.AddDotnetProject("migrations", "../AtlasGourmand.MigrationService/AtlasGourmand.MigrationService.csproj")
    .WithReference(db)
    .WaitFor(db);

var api = builder.AddDotnetProject("api", "../AtlasGourmand.Api/AtlasGourmand.Api.csproj")
    .WithReference(db)
    .WaitForCompletion(migrations)
    .WaitFor(keycloak)
    .WithEnvironment("Authentication__Schemes__Bearer__Authority", authority)
    .WithHttpHealthCheck("/health");

builder.AddDotnetProject("bff", "../AtlasGourmand.Bff/AtlasGourmand.Bff.csproj")
    .WithReference(api)
    .WaitFor(api)
    .WaitFor(keycloak)
    .WithEnvironment("Authentication__Schemes__OpenIdConnect__Authority", authority)
    .WithHttpHealthCheck("/health")
    .WithExternalHttpEndpoints();

builder.Build().Run();
