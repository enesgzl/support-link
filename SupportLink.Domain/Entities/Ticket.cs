using SupportLink.Domain.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Domain.Entities;

public class Ticket : BaseEntity, ITenantEntity, ISoftDelete
{
    public Guid TenantId { get; set; }

    // Şirket içinde sıralı, insanların okuyabileceği talep numarası (#1001, #1002...).
    // Adreslerde Id kullanılır; numara ekranda ve aramada kullanılır.
    public int Number { get; set; }

    private string _title = string.Empty;

    public string Title
    {
        get => _title;
        set
        {
            _title = value;
            SearchTitle = SearchText.Normalize(value);
        }
    }

    // Başlıkta Türkçe karakterlere duyarsız arama için sadeleştirilmiş başlık
    public string SearchTitle { get; private set; } = string.Empty;

    public string Description { get; set; } = string.Empty;
    public TicketPriority Priority { get; set; } = TicketPriority.Normal;
    public TicketStatus Status { get; set; } = TicketStatus.Open;
    public DateTime? SlaDeadline { get; set; }
    public DateTime? ResolvedAt { get; set; }

    // Bileti açan kullanıcı (Customer rolü yalnızca kendi biletlerini görebilsin diye)
    public Guid CreatedByUserId { get; set; }

    // Bileti üstlenen personel (opsiyonel)
    public Guid? AssignedToUserId { get; set; }

    // Müşterinin de görebildiği son hareket (açılış, açık yorum, durum değişikliği, atama).
    // İç notlar bu zamanı değiştirmez; müşteriye ekip içi hareket sızmasın.
    public DateTime LastActivityAt { get; set; } = DateTime.UtcNow;

    // Talebe yazılan son açık (iç not olmayan) mesaj destek ekibinden mi?
    // Müşteri listesinde "Destek yanıtladı" rozeti bu alandan gelir.
    public bool LastPublicReplyByStaff { get; set; }

    // Soft delete
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
}
