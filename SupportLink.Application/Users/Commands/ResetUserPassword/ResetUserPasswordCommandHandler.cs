using MediatR;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Users.Common;

namespace SupportLink.Application.Users.Commands.ResetUserPassword;

public sealed class ResetUserPasswordCommandHandler : IRequestHandler<ResetUserPasswordCommand>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;
    private readonly IPasswordHasher _passwordHasher;

    public ResetUserPasswordCommandHandler(IAppDbContext context, ICurrentUser currentUser, IPasswordHasher passwordHasher)
    {
        _context = context;
        _currentUser = currentUser;
        _passwordHasher = passwordHasher;
    }

    public async Task Handle(ResetUserPasswordCommand request, CancellationToken cancellationToken)
    {
        var user = await ManagedUsers.LoadAsync(_context, _currentUser, request.UserId, cancellationToken);
        ManagedUsers.EnsureNotSelf(_currentUser, user, "Kendi şifrenizi 'Şifremi değiştir' ile güncelleyin.");

        user.PasswordHash = _passwordHasher.Hash(request.NewPassword);

        // Eski şifreyle açılmış oturumlar kapanır
        user.RotateSecurityStamp();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
