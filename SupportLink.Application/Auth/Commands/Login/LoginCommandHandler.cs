using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Auth.Common;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Validation;

namespace SupportLink.Application.Auth.Commands.Login;

public sealed class LoginCommandHandler : IRequestHandler<LoginCommand, AuthResponse>
{
    // Hangi bilginin yanlış olduğunu söylemiyoruz (kullanıcı/şirket tahmin edilmesin diye)
    private const string InvalidCredentials = "Şirket kodu, kullanıcı adı veya şifre hatalı.";

    private readonly IAppDbContext _context;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtProvider _jwtProvider;

    public LoginCommandHandler(IAppDbContext context, IPasswordHasher passwordHasher, IJwtProvider jwtProvider)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _jwtProvider = jwtProvider;
    }

    public async Task<AuthResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var companyCode = Normalize.CompanyCode(request.CompanyCode);
        var username = Normalize.Username(request.Username);

        var tenant = await _context.Tenants
            .FirstOrDefaultAsync(t => t.Code == companyCode && t.IsActive, cancellationToken)
            ?? throw new UnauthorizedException(InvalidCredentials);

        // Login anında henüz token (tenant claim'i) olmadığı için tenant filtresini bilinçli olarak
        // devre dışı bırakıyor ve tenant'ı açıkça koşula yazıyoruz.
        var user = await _context.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(u => u.TenantId == tenant.Id && u.Username == username && u.IsActive, cancellationToken);

        if (user is null || !_passwordHasher.Verify(user.PasswordHash, request.Password))
            throw new UnauthorizedException(InvalidCredentials);

        user.LastLoginAt = DateTime.UtcNow;
        await _context.SaveChangesAsync(cancellationToken);

        return AuthResponse.Create(_jwtProvider, user, tenant);
    }
}
