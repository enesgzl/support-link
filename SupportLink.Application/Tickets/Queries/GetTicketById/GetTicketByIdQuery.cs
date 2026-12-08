using MediatR;
using SupportLink.Application.Tickets.Common;

namespace SupportLink.Application.Tickets.Queries.GetTicketById;

public sealed record GetTicketByIdQuery(Guid TicketId) : IRequest<TicketDto>;
