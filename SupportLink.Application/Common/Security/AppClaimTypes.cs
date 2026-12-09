namespace SupportLink.Application.Common.Security;

// JWT içindeki claim isimlerinin TEK kaynağı.
// JwtProvider (Infrastructure) bunları yazar, CurrentUser/CurrentTenantProvider (Api) bunları okur.
public static class AppClaimTypes
{
    public const string UserId = "sub";
    public const string Username = "name";
    public const string Role = "role";
    public const string TenantId = "tenant_id";
    public const string SecurityStamp = "stamp";
}
