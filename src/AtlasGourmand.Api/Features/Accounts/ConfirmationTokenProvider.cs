using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>The confirmation links' lifetime, a day (a reset link keeps the default provider's hour).</summary>
internal sealed class ConfirmationTokenProviderOptions : DataProtectionTokenProviderOptions
{
    public ConfirmationTokenProviderOptions()
    {
        Name = ConfirmationTokenProvider.ProviderName;
        TokenLifespan = TimeSpan.FromDays(1);
    }
}

/// <summary>
/// Signs the links that confirm an address, at sign-up and on a change of address: they serve for a
/// day, and once only — confirming renews the security stamp, which the token carries.
/// </summary>
internal sealed class ConfirmationTokenProvider(
    IDataProtectionProvider dataProtectionProvider,
    IOptions<ConfirmationTokenProviderOptions> options,
    ILogger<DataProtectorTokenProvider<AtlasUser>> logger)
    : DataProtectorTokenProvider<AtlasUser>(dataProtectionProvider, options, logger)
{
    public const string ProviderName = "Confirmation";
}
