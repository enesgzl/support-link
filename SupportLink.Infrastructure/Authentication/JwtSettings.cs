namespace SupportLink.Infrastructure.Authentication;

// appsettings.json içindeki "JwtSettings" bölümüne bağlanır
public sealed class JwtSettings
{
    public const string SectionName = "JwtSettings";

    public string Secret { get; init; } = string.Empty;
    public string Issuer { get; init; } = string.Empty;
    public string Audience { get; init; } = string.Empty;
    public int ExpiryMinutes { get; init; } = 120;
}
