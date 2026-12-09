using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Queries.GetAssignees;

public sealed class GetAssigneesQueryHandler : IRequestHandler<GetAssigneesQuery, List<AssigneeDto>>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public GetAssigneesQueryHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<List<AssigneeDto>> Handle(GetAssigneesQuery request, CancellationToken cancellationToken)
    {
        if (!_currentUser.IsStaff)
            throw new ForbiddenException();

        // Global Query Filter yalnızca isteği atan şirketin kullanıcılarını getirir
        return await _context.Users
            .AsNoTracking()
            .Where(u => u.Role == UserRole.Admin || u.Role == UserRole.Agent)
            .OrderBy(u => u.Username)
            .Select(u => new AssigneeDto(u.Id, u.Username, u.Role, u.IsActive))
            .ToListAsync(cancellationToken);
    }
}
