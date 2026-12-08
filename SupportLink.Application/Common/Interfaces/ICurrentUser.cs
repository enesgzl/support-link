using SupportLink.Domain.Enums;

namespace SupportLink.Application.Common.Interfaces;

// Sisteme istek atan (login olan) kullanıcının kimlik ve rol bilgisi.
// Tenant bilgisi ITenantProvider üzerinden okunur.
public interface ICurrentUser
{
    Guid UserId { get; }
    UserRole Role { get; }
    bool IsAdmin { get; }
}
