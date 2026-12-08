using MediatR;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Commands.CreateUser;

// Admin'in kendi şirketine yeni kullanıcı eklemesi. TenantId token'dan alınır.
public sealed record CreateUserCommand(
    string Username,
    string Password,
    UserRole Role
) : IRequest<Guid>;
