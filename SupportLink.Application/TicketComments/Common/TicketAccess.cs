using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Entities;

namespace SupportLink.Application.TicketComments.Common;

internal static class TicketAccess
{
    // Kullanıcının erişebildiği bileti getirir. Tenant ve soft delete filtresi global olarak uygulanır;
    // Customer başkasının biletine erişmeye çalışırsa bilet Id'si sızmasın diye 404 döner.
    public static async Task<Ticket> GetAccessibleTicketAsync(
        this IAppDbContext context, ICurrentUser currentUser, Guid ticketId, bool track, CancellationToken cancellationToken)
    {
        IQueryable<Ticket> query = track ? context.Tickets : context.Tickets.AsNoTracking();
        query = query.Where(t => t.Id == ticketId);

        if (!currentUser.IsStaff)
            query = query.Where(t => t.CreatedByUserId == currentUser.UserId);

        return await query.FirstOrDefaultAsync(cancellationToken)
               ?? throw new NotFoundException(nameof(Ticket), ticketId);
    }
}
