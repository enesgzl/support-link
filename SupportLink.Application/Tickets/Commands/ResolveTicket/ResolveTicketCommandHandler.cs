using MediatR;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.TicketComments.Common;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Commands.ResolveTicket;

public sealed class ResolveTicketCommandHandler : IRequestHandler<ResolveTicketCommand, TicketDto>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public ResolveTicketCommandHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<TicketDto> Handle(ResolveTicketCommand request, CancellationToken cancellationToken)
    {
        // Müşteri başkasının talebine erişemez (404); destek ekibi erişir ama talebin sahibi değilse 403
        var ticket = await _context.GetAccessibleTicketAsync(_currentUser, request.TicketId, track: true, cancellationToken);

        if (ticket.CreatedByUserId != _currentUser.UserId)
            throw new ForbiddenException("Talebi yalnızca açan kişi çözüldü olarak işaretleyebilir.");

        if (ticket.Status is not (TicketStatus.Open or TicketStatus.InProgress))
            throw new ConflictException("Talep zaten çözülmüş ya da kapatılmış.");

        var now = DateTime.UtcNow;
        ticket.Status = TicketStatus.Resolved;
        ticket.ResolvedAt = now;
        ticket.LastActivityAt = now;

        await _context.SaveChangesAsync(cancellationToken);

        return await _context.ReadTicketDtoAsync(ticket.Id, cancellationToken);
    }
}
