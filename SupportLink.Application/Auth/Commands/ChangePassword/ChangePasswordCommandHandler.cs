using FluentValidation;
using FluentValidation.Results;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Auth.Common;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Entities;

namespace SupportLink.Application.Auth.Commands.ChangePassword;

public sealed class ChangePasswordCommandHandler : IRequestHandler<ChangePasswordCommand, AuthResponse>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtProvider _jwtProvider;

    public ChangePasswordCommandHandler(
        IAppDbContext context,
        ICurrentUser currentUser,
        IPasswordHasher passwordHasher,
        IJwtProvider jwtProvider)
    {
        _context = context;
        _currentUser = currentUser;
        _passwordHasher = passwordHasher;
        _jwtProvider = jwtProvider;
    }

    public async Task<AuthResponse> Handle(ChangePasswordCommand request, CancellationToken cancellationToken)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == _currentUser.UserId, cancellationToken)
                   ?? throw new NotFoundException(nameof(User), _currentUser.UserId);

        // Yanlış mevcut şifre 401 değil 400 döner: istemci bunu oturum sonu sanıp çıkış yapmasın
        if (!_passwordHasher.Verify(user.PasswordHash, request.CurrentPassword))
        {
            throw new ValidationException(new[]
            {
                new ValidationFailure(nameof(request.CurrentPassword), "Mevcut şifre hatalı.")
            });
        }

        var tenant = await _context.Tenants.FirstAsync(t => t.Id == user.TenantId, cancellationToken);

        user.PasswordHash = _passwordHasher.Hash(request.NewPassword);
        user.RotateSecurityStamp();
        await _context.SaveChangesAsync(cancellationToken);

        return AuthResponse.Create(_jwtProvider, user, tenant);
    }
}
