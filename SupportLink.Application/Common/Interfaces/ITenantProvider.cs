namespace SupportLink.Application.Common.Interfaces;

public interface ITenantProvider
{
    // Sisteme istek atan (login olan) kullanıcının şirket ID'sini tutar
    Guid TenantId { get; }
}