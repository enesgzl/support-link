using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;

namespace SupportLink.Application.Tickets.Common;

internal static class TicketDtoReader
{
    // Komutlar kaydettikten sonra bileti isimleriyle birlikte yeniden okur
    public static Task<TicketDto> ReadTicketDtoAsync(this IAppDbContext context, Guid ticketId, CancellationToken cancellationToken) =>
        context.Tickets.AsNoTracking()
            .Where(t => t.Id == ticketId)
            .SelectDto(context.Users)
            .FirstAsync(cancellationToken);
}
