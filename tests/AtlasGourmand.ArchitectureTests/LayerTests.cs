using ArchUnitNET.Domain;
using ArchUnitNET.Fluent;
using ArchUnitNET.Loader;
using ArchUnitNET.xUnitV3;
using AtlasGourmand.Domain.Journal;
using AtlasGourmand.Infrastructure.Persistence;
using static ArchUnitNET.Fluent.ArchRuleDefinition;

namespace AtlasGourmand.ArchitectureTests;

/// <summary>
/// The dependency rules of docs/architecture.md, made to fail the build: the domain knows no
/// infrastructure, the infrastructure knows no host.
/// </summary>
public sealed class LayerTests
{
    private static readonly Architecture s_architecture = new ArchLoader()
        .LoadAssemblies(typeof(Stamp).Assembly, typeof(AtlasDbContext).Assembly, typeof(Program).Assembly)
        .Build();

    private static readonly IObjectProvider<IType> s_domain =
        Types().That().ResideInAssembly(typeof(Stamp).Assembly).As("Domain");

    private static readonly IObjectProvider<IType> s_infrastructure =
        Types().That().ResideInAssembly(typeof(AtlasDbContext).Assembly).As("Infrastructure");

    private static readonly IObjectProvider<IType> s_api =
        Types().That().ResideInAssembly(typeof(Program).Assembly).As("Api");

    [Fact]
    public void Domain_should_not_depend_on_infrastructure_or_api()
    {
        IArchRule rule = Types().That().Are(s_domain).Should().NotDependOnAny(s_infrastructure)
            .AndShould().NotDependOnAny(s_api);
        rule.Check(s_architecture);
    }

    [Fact]
    public void Domain_should_not_depend_on_entity_framework_or_aspnetcore()
    {
        IArchRule rule = Types().That().Are(s_domain).Should().NotDependOnAny(
            Types().That().ResideInNamespaceMatching(@"^Microsoft\.(EntityFrameworkCore|AspNetCore)(\..*)?$"));
        rule.Check(s_architecture);
    }

    [Fact]
    public void Infrastructure_should_not_depend_on_api()
    {
        IArchRule rule = Types().That().Are(s_infrastructure).Should().NotDependOnAny(s_api);
        rule.Check(s_architecture);
    }
}
