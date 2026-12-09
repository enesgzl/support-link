using SupportLink.Domain.Common;

namespace SupportLink.Domain.Entities;

// Bilet üzerindeki yazışma. Yazışma geçmişi değiştirilemesin diye yorumlar düzenlenmez/silinmez.
public class TicketComment : BaseEntity, ITenantEntity
{
    public Guid TenantId { get; set; }
    public Guid TicketId { get; set; }
    public Guid AuthorUserId { get; set; }
    public string Body { get; set; } = string.Empty;

    // İç not: yalnızca destek ekibi (Admin/Agent) görür, müşteriye asla gönderilmez
    public bool IsInternal { get; set; }
}
