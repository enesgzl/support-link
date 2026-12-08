using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Entities;

namespace SupportLink.Application.Auth.Common;

public sealed record AuthResponse(
    string Token,
    DateTime ExpiresAt,
    Guid UserId,
    string Username,
    string Role,
    string CompanyCode,
    string CompanyName)
{
    public static AuthResponse Create(IJwtProvider jwtProvider, User user, Tenant tenant)
    {
        var token = jwtProvider.GenerateToken(user);
        return new AuthResponse(
            token.Token,
            token.ExpiresAt,
            user.Id,
            user.Username,
            user.Role.ToString(),
            tenant.Code,
            tenant.Name);
    }
}
