namespace SupportLink.Domain.Common;

public abstract class BaseEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Son güncellenme zamanı (Faz 3'te AuditInterceptor tarafından otomatik doldurulacak)
    public DateTime? UpdatedAt { get; set; }
}
