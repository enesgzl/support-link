using MediatR;
using SupportLink.Application.Tickets.Common;

namespace SupportLink.Application.Tickets.Commands.ResolveTicket;

// Talebi açan kişinin "Sorunum çözüldü" demesi. Destek ekibi durumu PATCH /status ile değiştirir.
public sealed record ResolveTicketCommand(Guid TicketId) : IRequest<TicketDto>;
