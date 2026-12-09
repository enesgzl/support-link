using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Commands.UpdateTicketStatus;

public sealed class UpdateTicketStatusCommandHandler : IRequestHandler<UpdateTicketStatusCommand, TicketDto>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public UpdateTicketStatusCommandHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<TicketDto> Handle(UpdateTicketStatusCommand request, CancellationToken cancellationToken)
    {
        if (!_currentUser.IsStaff)
            throw new ForbiddenException();

        var ticket = await _context.Tickets.FirstOrDefaultAsync(t => t.Id == request.TicketId, cancellationToken)
                     ?? throw new NotFoundException(nameof(Ticket), request.TicketId);

        if (ticket.Status != request.Status)
            ticket.LastActivityAt = DateTime.UtcNow;

        ticket.Status = request.Status;

        // Çözüldü/Kapandı ise çözüm zamanını işaretle; yeniden açılırsa temizle
        ticket.ResolvedAt = request.Status is TicketStatus.Resolved or TicketStatus.Closed
            ? ticket.ResolvedAt ?? DateTime.UtcNow
            : null;

        await _context.SaveChangesAsync(cancellationToken);

        return await _context.ReadTicketDtoAsync(ticket.Id, cancellationToken);
    }
}
