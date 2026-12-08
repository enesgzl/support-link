namespace SupportLink.Api.Services;

public static class RateLimitPolicies
{
    // Login/Register: IP başına dakikada 5 istek
    public const string Auth = "auth";
}
