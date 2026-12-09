using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;

namespace SupportLink.Application.Tickets.Common;

internal static class TicketNumbering
{
    // Her şirketin ilk talebi #1001 olur
    public const int FirstNumber = 1001;

    // Şirketteki en büyük numaranın bir fazlası. Silinmiş talepler de sayılır (numara tekrar kullanılmaz);
    // bu yüzden global filtreler kapatılıp şirket filtresi elle uygulanır.
    public static async Task<int> NextTicketNumberAsync(this IAppDbContext context, Guid tenantId, CancellationToken cancellationToken)
    {
        var max = await context.Tickets
            .IgnoreQueryFilters()
            .Where(t => t.TenantId == tenantId)
            .MaxAsync(t => (int?)t.Number, cancellationToken);

        return max is int value && value >= FirstNumber ? value + 1 : FirstNumber;
    }
}
