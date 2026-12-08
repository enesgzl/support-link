using MediatR;
using SupportLink.Application.Common.Models;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Queries.GetTickets;

public class GetTicketsQuery : IRequest<PagedResult<TicketDto>>
{
    public TicketStatus? Status { get; set; }
    public TicketPriority? Priority { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}
