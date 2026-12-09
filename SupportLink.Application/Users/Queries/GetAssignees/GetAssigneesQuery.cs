using MediatR;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Queries.GetAssignees;

// Bilet atanabilecek destek ekibi (Admin + Agent). Müşteriler bu listede yer almaz.
public sealed record GetAssigneesQuery : IRequest<List<AssigneeDto>>;

public sealed record AssigneeDto(
    Guid Id,
    string Username,
    UserRole Role,
    bool IsActive);
