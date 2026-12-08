using MediatR;
using SupportLink.Application.Auth.Common;

namespace SupportLink.Application.Auth.Commands.Login;

// Login bir Command'dır çünkü LastLoginAt alanını günceller.
public sealed record LoginCommand(
    string CompanyCode,
    string Username,
    string Password
) : IRequest<AuthResponse>;
