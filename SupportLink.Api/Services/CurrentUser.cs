using System.Security.Claims;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Security;
using SupportLink.Domain.Enums;

namespace SupportLink.Api.Services;

// Giriş yapan kullanıcının bilgilerini JWT claim'lerinden okur.
// HttpContext olmayan durumlarda (Hangfire job'u gibi) hata fırlatmaz, boş değer döner.
public sealed class CurrentUser : ICurrentUser
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUser(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    private ClaimsPrincipal? Principal => _httpContextAccessor.HttpContext?.User;

    public Guid UserId =>
        Guid.TryParse(Principal?.FindFirst(AppClaimTypes.UserId)?.Value, out var id) ? id : Guid.Empty;

    public UserRole Role =>
        Enum.TryParse<UserRole>(Principal?.FindFirst(AppClaimTypes.Role)?.Value, out var role) && Enum.IsDefined(role)
            ? role
            : UserRole.Customer; // Rol okunamazsa en düşük yetki

    public bool IsAdmin => Role == UserRole.Admin;

    public bool IsStaff => Role is UserRole.Admin or UserRole.Agent;
}
