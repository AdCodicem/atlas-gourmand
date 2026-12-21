using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using AtlasGourmand.Domain.Recipes;
using AwesomeAssertions;

namespace AtlasGourmand.Domain.UnitTests.Journal;

public sealed class StampTests
{
    private static readonly UserId s_lou = UserId.Create("lou");
    private static readonly RecipeId s_phoBo = RecipeId.Create("pho-bo");
    private static readonly DateTimeOffset s_march = new(2026, 3, 14, 19, 30, 0, TimeSpan.FromHours(7));

    [Fact]
    public void First_should_count_one_time_at_the_cooking_date_in_utc()
    {
        var stamp = Stamp.First(s_lou, s_phoBo, s_march);

        stamp.Times.Should().Be(1);
        stamp.FirstStampedAt.Should().Be(s_march);
        stamp.FirstStampedAt.Offset.Should().Be(TimeSpan.Zero);
    }

    [Fact]
    public void StampAgain_should_count_one_more_time_and_keep_the_first_date_when_cooked_later()
    {
        var stamp = Stamp.First(s_lou, s_phoBo, s_march);

        stamp.StampAgain(s_march.AddDays(10));

        stamp.Times.Should().Be(2);
        stamp.FirstStampedAt.Should().Be(s_march);
    }

    [Fact]
    public void StampAgain_should_take_the_earlier_date_when_an_offline_device_reports_an_older_cooking()
    {
        var stamp = Stamp.First(s_lou, s_phoBo, s_march);

        stamp.StampAgain(s_march.AddDays(-3));

        stamp.Times.Should().Be(2);
        stamp.FirstStampedAt.Should().Be(s_march.AddDays(-3));
    }
}

public sealed class StampMergeTests
{
    private static readonly UserId s_lou = UserId.Create("lou");
    private static readonly RecipeId s_phoBo = RecipeId.Create("pho-bo");
    private static readonly DateTimeOffset s_march = new(2026, 3, 14, 12, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Merge_should_add_the_devices_count_and_keep_the_earlier_date()
    {
        var stamp = Stamp.First(s_lou, s_phoBo, s_march);
        stamp.StampAgain(s_march.AddDays(1));

        stamp.Merge(s_march.AddDays(-4), 2);

        stamp.Times.Should().Be(4);
        stamp.FirstStampedAt.Should().Be(s_march.AddDays(-4));
    }

    [Fact]
    public void FromDevice_should_count_at_least_once()
    {
        Stamp.FromDevice(s_lou, s_phoBo, s_march, 0).Times.Should().Be(1);
        Stamp.FromDevice(s_lou, s_phoBo, s_march, 3).Times.Should().Be(3);
    }
}
