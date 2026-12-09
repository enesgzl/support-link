using MediatR;
using SupportLink.Application.Auth.Common;

namespace SupportLink.Application.Auth.Commands.ChangePassword;

// Giriş yapmış kullanıcının kendi şifresini değiştirmesi.
// Diğer cihazlardaki oturumlar kapanır; bu istek için yeni token döner.
public sealed record ChangePasswordCommand(
    string CurrentPassword,
    string NewPassword
) : IRequest<AuthResponse>;
