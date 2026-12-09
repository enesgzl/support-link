using SupportLink.Domain.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Domain.Entities;

public class Ticket : BaseEntity, ITenantEntity, ISoftDelete
{
    public Guid TenantId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TicketPriority Priority { get; set; } = TicketPriority.Normal;
    public TicketStatus Status { get; set; } = TicketStatus.Open;
    public DateTime? SlaDeadline { get; set; }
    public DateTime? ResolvedAt { get; set; }

    // Bileti açan kullanıcı (Customer rolü yalnızca kendi biletlerini görebilsin diye)
    public Guid CreatedByUserId { get; set; }

    // Bileti üstlenen personel (opsiyonel)
    public Guid? AssignedToUserId { get; set; }

    // Soft delete
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
}
