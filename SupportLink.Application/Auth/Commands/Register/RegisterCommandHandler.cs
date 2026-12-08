using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Auth.Common;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Validation;
using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Auth.Commands.Register;

public sealed class RegisterCommandHandler : IRequestHandler<RegisterCommand, AuthResponse>
{
    private readonly IAppDbContext _context;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtProvider _jwtProvider;

    public RegisterCommandHandler(IAppDbContext context, IPasswordHasher passwordHasher, IJwtProvider jwtProvider)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _jwtProvider = jwtProvider;
    }

    public async Task<AuthResponse> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var companyCode = Normalize.CompanyCode(request.CompanyCode);

        var codeExists = await _context.Tenants.AnyAsync(t => t.Code == companyCode, cancellationToken);
        if (codeExists)
            throw new ConflictException($"'{companyCode}' şirket kodu zaten kullanılıyor.");

        var tenant = new Tenant
        {
            Name = request.CompanyName.Trim(),
            Code = companyCode
        };

        var admin = new User
        {
            TenantId = tenant.Id,
            Username = Normalize.Username(request.Username),
            PasswordHash = _passwordHasher.Hash(request.Password),
            Role = UserRole.Admin,
            LastLoginAt = DateTime.UtcNow
        };

        _context.Tenants.Add(tenant);
        _context.Users.Add(admin);
        await _context.SaveChangesAsync(cancellationToken);

        // Kayıt sonrası kullanıcı doğrudan oturum açmış sayılır
        return AuthResponse.Create(_jwtProvider, admin, tenant);
    }
}
