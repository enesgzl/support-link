using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Users.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Commands.SetUserActive;

public sealed class SetUserActiveCommandHandler : IRequestHandler<SetUserActiveCommand>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public SetUserActiveCommandHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(SetUserActiveCommand request, CancellationToken cancellationToken)
    {
        var user = await ManagedUsers.LoadAsync(_context, _currentUser, request.UserId, cancellationToken);

        if (user.IsActive == request.IsActive)
            return;

        if (!request.IsActive)
        {
            ManagedUsers.EnsureNotSelf(_currentUser, user, "Kendi hesabınızı pasif yapamazsınız.");
            await ManagedUsers.EnsureNotLastActiveAdminAsync(_context, user, cancellationToken);

            // Mevcut oturumları hemen kapat
            user.RotateSecurityStamp();

            // Pasif personelin üzerindeki açık talepler boşa çıkar ve "Atanmamış" listesine düşer
            var now = DateTime.UtcNow;
            var assigned = await _context.Tickets
                .Where(t => t.AssignedToUserId == user.Id
                            && (t.Status == TicketStatus.Open || t.Status == TicketStatus.InProgress))
                .ToListAsync(cancellationToken);
            foreach (var ticket in assigned)
            {
                ticket.AssignedToUserId = null;
                ticket.LastActivityAt = now;
            }
        }

        user.IsActive = request.IsActive;
        await _context.SaveChangesAsync(cancellationToken);
    }
}
