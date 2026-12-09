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

    // Oturum damgası: token'a yazılır ve her istekte veritabanındakiyle karşılaştırılır.
    // Pasif yapma, rol değişikliği veya şifre değişikliğinde yenilenir; böylece eski token'lar hemen geçersiz olur.
    public string SecurityStamp { get; private set; } = NewStamp();

    public void RotateSecurityStamp() => SecurityStamp = NewStamp();

    private static string NewStamp() => Guid.NewGuid().ToString("N");
}
