using SupportLink.Domain.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Domain.Entities;

public class User : BaseEntity, ITenantEntity
{
    public Guid TenantId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;

    // RBAC için rol bilgisi
    public UserRole Role { get; set; } = UserRole.Customer;

    public bool IsActive { get; set; } = true;
    public DateTime? LastLoginAt { get; set; }
}
