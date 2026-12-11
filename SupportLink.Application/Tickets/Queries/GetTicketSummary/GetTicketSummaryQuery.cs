using MediatR;

namespace SupportLink.Application.Tickets.Queries.GetTicketSummary;

// Özet ekranındaki sayılar. Müşteri yalnızca kendi taleplerinin, destek ekibi şirketin tüm taleplerinin sayılarını alır.
public sealed record GetTicketSummaryQuery : IRequest<TicketSummaryDto>;

// AwaitingCustomer: devam eden ve son açık mesajı destek ekibinden gelen talepler
// (müşteri için "Destek yanıtladı", ekip için "Müşterinin yanıtı bekleniyor")
// Staff: panelin kart sayıları; müşteriye null döner
public sealed record TicketSummaryDto(
    int Open, int InProgress, int Resolved, int Closed, int AwaitingCustomer, StaffTicketSummaryDto? Staff);

// Her sayı, GetTickets'ın aynı addaki View filtresiyle birebir aynıdır
public sealed record StaffTicketSummaryDto(int Unassigned, int Breached, int Mine, int AwaitingStaff);
