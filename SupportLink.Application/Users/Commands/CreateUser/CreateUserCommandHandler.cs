using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Validation;
using SupportLink.Domain.Entities;

namespace SupportLink.Application.Users.Commands.CreateUser;

public sealed class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, Guid>
{
    private readonly IAppDbContext _context;
    private readonly ITenantProvider _tenantProvider;
    private readonly ICurrentUser _currentUser;
    private readonly IPasswordHasher _passwordHasher;

    public CreateUserCommandHandler(
        IAppDbContext context,
        ITenantProvider tenantProvider,
        ICurrentUser currentUser,
        IPasswordHasher passwordHasher)
    {
        _context = context;
        _tenantProvider = tenantProvider;
        _currentUser = currentUser;
        _passwordHasher = passwordHasher;
    }

    public async Task<Guid> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        // Controller'daki [Authorize(Roles = "Admin")] kuralına ek savunma katmanı
        if (!_currentUser.IsAdmin)
            throw new ForbiddenException();

        var tenantId = _tenantProvider.TenantId;
        var username = Normalize.Username(request.Username);

        var exists = await _context.Users
            .AnyAsync(u => u.TenantId == tenantId && u.Username == username, cancellationToken);
        if (exists)
            throw new ConflictException($"'{username}' kullanıcı adı bu şirkette zaten kullanılıyor.");

        var user = new User
        {
            TenantId = tenantId,
            Username = username,
            PasswordHash = _passwordHasher.Hash(request.Password),
            Role = request.Role
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync(cancellationToken);

        return user.Id;
    }
}
