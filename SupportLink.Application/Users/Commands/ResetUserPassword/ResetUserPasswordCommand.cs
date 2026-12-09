using MediatR;

namespace SupportLink.Application.Users.Commands.ResetUserPassword;

// Admin'in bir kullanıcıya geçici şifre vermesi (şifresini unutan personel veya müşteri)
public sealed record ResetUserPasswordCommand(Guid UserId, string NewPassword) : IRequest;
