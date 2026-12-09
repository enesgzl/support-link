using MediatR;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Users.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Commands.ChangeUserRole;

public sealed class ChangeUserRoleCommandHandler : IRequestHandler<ChangeUserRoleCommand>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public ChangeUserRoleCommandHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(ChangeUserRoleCommand request, CancellationToken cancellationToken)
    {
        var user = await ManagedUsers.LoadAsync(_context, _currentUser, request.UserId, cancellationToken);

        if (user.Role == UserRole.Customer)
            throw new ConflictException("Müşteri hesapları destek ekibi rolüne çevrilemez.");

        if (user.Role == request.Role)
            return;

        ManagedUsers.EnsureNotSelf(_currentUser, user, "Kendi rolünüzü değiştiremezsiniz.");
        if (request.Role != UserRole.Admin)
            await ManagedUsers.EnsureNotLastActiveAdminAsync(_context, user, cancellationToken);

        user.Role = request.Role;

        // Token'daki eski rol kullanılmasın; kullanıcı yeniden giriş yapar
        user.RotateSecurityStamp();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
