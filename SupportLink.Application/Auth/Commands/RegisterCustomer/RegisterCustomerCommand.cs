using MediatR;
using SupportLink.Application.Auth.Common;

namespace SupportLink.Application.Auth.Commands.RegisterCustomer;

// Müşterinin, bir şirketin destek portalından kendi kendine hesap açması.
// Rol her zaman Customer'dır; istemciden ALINMAZ.
public sealed record RegisterCustomerCommand(
    string CompanyCode,
    string Username,
    string Password
) : IRequest<AuthResponse>;
