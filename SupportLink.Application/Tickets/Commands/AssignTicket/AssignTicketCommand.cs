using MediatR;
using SupportLink.Application.Tickets.Common;

namespace SupportLink.Application.Tickets.Commands.AssignTicket;

// AssigneeUserId null gönderilirse atama kaldırılır.
public sealed record AssignTicketCommand(Guid TicketId, Guid? AssigneeUserId) : IRequest<TicketDto>;
