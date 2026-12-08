namespace SupportLink.Domain.Common;

public interface ITenantEntity
{
    // Tenant.Id ile eşleşen yabancı anahtar
    Guid TenantId { get; set; }
}
