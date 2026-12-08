using MediatR;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Queries.GetUsers;

// Admin'in kendi şirketindeki kullanıcıları listelemesi (örn. bilet atama listesi için)
public sealed record GetUsersQuery : IRequest<List<UserDto>>;

public sealed record UserDto(
    Guid Id,
    string Username,
    UserRole Role,
    bool IsActive,
    DateTime CreatedAt,
    DateTime? LastLoginAt);
