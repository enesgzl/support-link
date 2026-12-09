using MediatR;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Commands.ChangeUserRole;

// Admin'in destek ekibindeki bir kullanıcının rolünü Agent <-> Admin arasında değiştirmesi
public sealed record ChangeUserRoleCommand(Guid UserId, UserRole Role) : IRequest;
