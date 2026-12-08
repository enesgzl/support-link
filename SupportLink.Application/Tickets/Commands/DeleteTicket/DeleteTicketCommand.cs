using MediatR;

namespace SupportLink.Application.Tickets.Commands.DeleteTicket;

public sealed record DeleteTicketCommand(Guid TicketId) : IRequest;
