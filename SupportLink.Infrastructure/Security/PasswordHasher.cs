using Microsoft.AspNetCore.Identity;
using SupportLink.Domain.Entities;
using IAppPasswordHasher = SupportLink.Application.Common.Interfaces.IPasswordHasher;

namespace SupportLink.Infrastructure.Security;

// Microsoft'un ASP.NET Core Identity ile aynı algoritmasını (PBKDF2 + salt) kullanır.
public sealed class PasswordHasher : IAppPasswordHasher
{
    private readonly PasswordHasher<User> _hasher = new();

    public string Hash(string password) => _hasher.HashPassword(null!, password);

    public bool Verify(string passwordHash, string providedPassword)
    {
        if (string.IsNullOrEmpty(passwordHash))
            return false;

        var result = _hasher.VerifyHashedPassword(null!, passwordHash, providedPassword);
        return result is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
    }
}
