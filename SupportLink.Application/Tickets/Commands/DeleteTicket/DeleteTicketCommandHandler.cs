using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Entities;

namespace SupportLink.Application.Tickets.Commands.DeleteTicket;

public sealed class DeleteTicketCommandHandler : IRequestHandler<DeleteTicketCommand>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public DeleteTicketCommandHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(DeleteTicketCommand request, CancellationToken cancellationToken)
    {
        if (!_currentUser.IsAdmin)
            throw new ForbiddenException();

        var ticket = await _context.Tickets.FirstOrDefaultAsync(t => t.Id == request.TicketId, cancellationToken)
                     ?? throw new NotFoundException(nameof(Ticket), request.TicketId);

        // Soft delete: kayıt fiziksel olarak silinmez, işaretlenir (Faz 3'te global filtre gizleyecek)
        ticket.IsDeleted = true;
        ticket.DeletedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);
    }
}
