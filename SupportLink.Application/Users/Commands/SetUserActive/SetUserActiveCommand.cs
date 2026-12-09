using MediatR;

namespace SupportLink.Application.Users.Commands.SetUserActive;

// Admin'in bir kullanıcıyı (personel veya müşteri) aktif/pasif yapması
public sealed record SetUserActiveCommand(Guid UserId, bool IsActive) : IRequest;
