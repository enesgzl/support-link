using MediatR;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Queries.GetUsers;

// Admin'in kendi şirketindeki tüm kullanıcıları (müşteriler dahil) listelemesi
public sealed record GetUsersQuery : IRequest<List<UserDto>>;

public sealed record UserDto(
    Guid Id,
    string Username,
    UserRole Role,
    bool IsActive,
    DateTime CreatedAt,
    DateTime? LastLoginAt,
    // Personel: üzerine atanmış açık + devam eden talep sayısı. Müşteri: açtığı açık + devam eden talep sayısı.
    int OpenTicketCount);
