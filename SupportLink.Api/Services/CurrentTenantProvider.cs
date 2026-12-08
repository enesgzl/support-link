using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Security;

namespace SupportLink.Api.Services;

public class CurrentTenantProvider : ITenantProvider
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentTenantProvider(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public Guid TenantId
    {
        get
        {
            // Tenant bilgisi imzalı JWT'nin içindeki claim'den okunur (istemci değiştiremez).
            var tenantId = _httpContextAccessor.HttpContext?.User.FindFirst(AppClaimTypes.TenantId)?.Value;

            // Claim yoksa (anonim istek / arka plan görevi) Guid.Empty döner.
            // Guid.Empty hiçbir şirkete ait olmadığından global filtre boş sonuç verir (fail-closed).
            // Asıl erişim kontrolü controller'lardaki [Authorize] ile yapılır.
            return Guid.TryParse(tenantId, out var parsed) ? parsed : Guid.Empty;
        }
    }
}
