using MediatR;
using SupportLink.Application.Common.Models;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Queries.GetTickets;

public class GetTicketsQuery : IRequest<PagedResult<TicketDto>>
{
    public TicketStatus? Status { get; set; }
    public TicketPriority? Priority { get; set; }

    // Active: Açık + İşlemde, Replied: devam eden ve son açık mesajı destek ekibinden,
    // Done: Çözüldü + Kapandı (Status ile birlikte verilirse ikisi de uygulanır)
    public TicketGroup? Group { get; set; }

    // Panelin özet kartı (yalnızca destek ekibi; müşteri gönderirse 403)
    public TicketView? View { get; set; }

    // Başlıkta (Türkçe karakterlere duyarsız) ya da talep numarasında ("1024", "#1024") arama
    public string? Search { get; set; }

    // Created: en yeni açılan önce (varsayılan), Activity: son hareketi en yeni olan önce
    public TicketSort Sort { get; set; } = TicketSort.Created;
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public enum TicketGroup
{
    Active = 1,
    Done = 2,
    Replied = 3
}

public enum TicketSort
{
    Created = 1,
    Activity = 2
}
