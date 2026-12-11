using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Common;

// Panelin özet kartları. Hepsi yalnızca devam eden (Açık + İşlemde) talepleri kapsar.
public enum TicketView
{
    // Kimseye atanmamış
    Unassigned = 1,

    // Çözüm süresi (SLA) aşılmış
    Breached = 2,

    // İsteği yapan personele atanmış
    Mine = 3,

    // Son açık mesajı müşteriden gelen ya da hiç yanıtlanmamış
    AwaitingStaff = 4
}

internal static class TicketViewQueries
{
    // Liste (GetTickets) ve kart sayıları (GetTicketSummary) aynı tanımı kullanır; ikisi hep tutarlı kalır.
    public static IQueryable<Ticket> WhereView(this IQueryable<Ticket> tickets, TicketView view, Guid currentUserId)
    {
        var active = tickets.Where(t => t.Status == TicketStatus.Open || t.Status == TicketStatus.InProgress);

        return view switch
        {
            TicketView.Unassigned => active.Where(t => t.AssignedToUserId == null),
            TicketView.Breached => active.Where(t => t.SlaDeadline != null && t.SlaDeadline < DateTime.UtcNow),
            TicketView.Mine => active.Where(t => t.AssignedToUserId == currentUserId),
            TicketView.AwaitingStaff => active.Where(t => !t.LastPublicReplyByStaff),
            _ => throw new ArgumentOutOfRangeException(nameof(view), view, null)
        };
    }
}
