using SupportLink.Domain.Common;

namespace SupportLink.Domain.Entities;

public class AuditLog : BaseEntity, ITenantEntity
{
    public Guid TenantId { get; set; }

    // Değişikliği yapan kullanıcı (arka plan görevlerinde null olur)
    public Guid? UserId { get; set; }

    public string TableName { get; set; } = string.Empty;

    // Değişen kaydın Id'si
    public string EntityId { get; set; } = string.Empty;

    public string Action { get; set; } = string.Empty; // Added, Modified, Deleted
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
}
