using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Auth.Common;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Validation;
using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Auth.Commands.RegisterCustomer;

public sealed class RegisterCustomerCommandHandler : IRequestHandler<RegisterCustomerCommand, AuthResponse>
{
    private readonly IAppDbContext _context;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtProvider _jwtProvider;

    public RegisterCustomerCommandHandler(IAppDbContext context, IPasswordHasher passwordHasher, IJwtProvider jwtProvider)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _jwtProvider = jwtProvider;
    }

    public async Task<AuthResponse> Handle(RegisterCustomerCommand request, CancellationToken cancellationToken)
    {
        var companyCode = Normalize.CompanyCode(request.CompanyCode);
        var username = Normalize.Username(request.Username);

        var tenant = await _context.Tenants
            .FirstOrDefaultAsync(t => t.Code == companyCode && t.IsActive, cancellationToken)
            ?? throw new NotFoundException("Şirket", companyCode);

        // Kayıt anında henüz token (tenant claim'i) olmadığı için tenant filtresini bilinçli olarak
        // devre dışı bırakıyor ve tenant'ı açıkça koşula yazıyoruz.
        var exists = await _context.Users
            .IgnoreQueryFilters()
            .AnyAsync(u => u.TenantId == tenant.Id && u.Username == username, cancellationToken);
        if (exists)
            throw new ConflictException($"'{username}' kullanıcı adı bu şirkette zaten kullanılıyor.");

        var customer = new User
        {
            TenantId = tenant.Id,
            Username = username,
            PasswordHash = _passwordHasher.Hash(request.Password),
            Role = UserRole.Customer,
            LastLoginAt = DateTime.UtcNow
        };

        _context.Users.Add(customer);
        await _context.SaveChangesAsync(cancellationToken);

        // Kayıt sonrası müşteri doğrudan oturum açmış sayılır
        return AuthResponse.Create(_jwtProvider, customer, tenant);
    }
}
