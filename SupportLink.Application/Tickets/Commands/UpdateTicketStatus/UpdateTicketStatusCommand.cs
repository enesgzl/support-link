using MediatR;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Commands.UpdateTicketStatus;

public sealed record UpdateTicketStatusCommand(Guid TicketId, TicketStatus Status) : IRequest<TicketDto>;
