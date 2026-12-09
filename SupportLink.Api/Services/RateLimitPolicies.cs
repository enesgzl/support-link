namespace SupportLink.Api.Services;

public static class RateLimitPolicies
{
    // Login/Register: IP başına dakikada 5 istek
    public const string Auth = "auth";

    // Giriş gerektirmeyen herkese açık uç noktalar (şirket bilgisi): IP başına dakikada 30 istek
    public const string Public = "public";
}
