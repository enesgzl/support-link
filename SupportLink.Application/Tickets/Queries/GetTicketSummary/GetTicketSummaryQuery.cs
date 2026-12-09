using MediatR;

namespace SupportLink.Application.Tickets.Queries.GetTicketSummary;

// Özet ekranındaki sayılar. Müşteri yalnızca kendi taleplerinin, destek ekibi şirketin tüm taleplerinin sayılarını alır.
public sealed record GetTicketSummaryQuery : IRequest<TicketSummaryDto>;

// AwaitingCustomer: devam eden ve son açık mesajı destek ekibinden gelen talepler
// (müşteri için "Destek yanıtladı", ekip için "Müşterinin yanıtı bekleniyor")
public sealed record TicketSummaryDto(int Open, int InProgress, int Resolved, int Closed, int AwaitingCustomer);
