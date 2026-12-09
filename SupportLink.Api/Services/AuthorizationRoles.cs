using SupportLink.Domain.Enums;

namespace SupportLink.Api.Services;

// [Authorize(Roles = ...)] için rol grupları (virgül = "veya")
public static class AuthorizationRoles
{
    // Yalnızca şirket yöneticisi
    public const string Admin = nameof(UserRole.Admin);

    // Destek ekibi: yönetici + destek çalışanı
    public const string Staff = nameof(UserRole.Admin) + "," + nameof(UserRole.Agent);
}
