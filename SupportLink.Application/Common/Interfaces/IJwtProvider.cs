using SupportLink.Application.Common.Models;
using SupportLink.Domain.Entities;

namespace SupportLink.Application.Common.Interfaces;

public interface IJwtProvider
{
    AccessToken GenerateToken(User user);
}
