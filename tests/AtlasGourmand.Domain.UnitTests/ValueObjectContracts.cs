using AdCodicem.ValueObjects.Testing;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Recipes;

namespace AtlasGourmand.Domain.UnitTests;

public sealed class UserIdContract : ValueObjectContract<UserId, string>
{
    protected override IEnumerable<string> AcceptedValues =>
        ["lou", "f47ac10b-58cc-4372-a567-0e02b2c3d479", "auth0|5f7c8ec7c33c6c004bbafe82", "system"];

    protected override IEnumerable<string> RejectedValues => ["", "with space", "é", new string('a', 256)];
}

public sealed class RecipeIdContract : ValueObjectContract<RecipeId, string>
{
    protected override IEnumerable<string> AcceptedValues => ["pho-bo", "mrouzia-tagine", "cacio-e-pepe", "7up-cake"];

    protected override IEnumerable<string> RejectedValues => ["", "Pho-Bo", "pho bo", "pho--bo", "-pho", "phở-bò"];
}
