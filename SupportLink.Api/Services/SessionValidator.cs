using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Security;

namespace SupportLink.Api.Services;

// İmzası geçerli bir token'ın hâlâ kullanılabilir olup olmadığını veritabanından doğrular.
// Kullanıcı pasif yapıldıysa ya da oturum damgası (rol/şifre değişikliğiyle) yenilendiyse
// token süresi dolmamış olsa bile reddedilir.
public sealed class SessionValidator
{
    private readonly IAppDbContext _context;

    public SessionValidator(IAppDbContext context)
    {
        _context = context;
    }

    public async Task<bool> IsValidAsync(ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(principal.FindFirst(AppClaimTypes.UserId)?.Value, out var userId)
            || !Guid.TryParse(principal.FindFirst(AppClaimTypes.TenantId)?.Value, out var tenantId))
            return false;

        var stamp = principal.FindFirst(AppClaimTypes.SecurityStamp)?.Value;
        if (string.IsNullOrEmpty(stamp))
            return false; // Damgası olmayan eski token'lar: yeniden giriş gerekir

        // Bu noktada HttpContext.User henüz atanmadığından tenant filtresi kullanılamaz;
        // şirket koşulu açıkça yazılır.
        return await _context.Users
            .IgnoreQueryFilters()
            .AnyAsync(u => u.Id == userId
                           && u.TenantId == tenantId
                           && u.IsActive
                           && u.SecurityStamp == stamp
                           && _context.Tenants.Any(t => t.Id == tenantId && t.IsActive),
                cancellationToken);
    }
}
