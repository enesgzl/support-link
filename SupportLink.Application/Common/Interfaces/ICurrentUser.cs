using SupportLink.Domain.Enums;

namespace SupportLink.Application.Common.Interfaces;

// Sisteme istek atan (login olan) kullanıcının kimlik ve rol bilgisi.
// Tenant bilgisi ITenantProvider üzerinden okunur.
public interface ICurrentUser
{
    Guid UserId { get; }
    UserRole Role { get; }

    // Şirket yöneticisi
    bool IsAdmin { get; }

    // Destek ekibi (Admin veya Agent): şirketin tüm biletlerini görür ve yönetir
    bool IsStaff { get; }
}
