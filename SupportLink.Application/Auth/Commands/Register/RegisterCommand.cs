using MediatR;
using SupportLink.Application.Auth.Common;

namespace SupportLink.Application.Auth.Commands.Register;

// Yeni şirket (Tenant) + o şirketin ilk Admin kullanıcısını oluşturur.
// Role ve TenantId istemciden ALINMAZ; kayıt olan kişi her zaman kendi şirketinin Admin'idir.
public sealed record RegisterCommand(
    string CompanyName,
    string CompanyCode,
    string Username,
    string Password
) : IRequest<AuthResponse>;
