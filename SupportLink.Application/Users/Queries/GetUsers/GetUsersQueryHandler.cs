using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Queries.GetUsers;

public sealed class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, List<UserDto>>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public GetUsersQueryHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<List<UserDto>> Handle(GetUsersQuery request, CancellationToken cancellationToken)
    {
        if (!_currentUser.IsAdmin)
            throw new ForbiddenException();

        // Global Query Filter yalnızca isteği atan şirketin kullanıcılarını getirir
        return await _context.Users
            .AsNoTracking()
            .OrderBy(u => u.Username)
            .Select(u => new UserDto(
                u.Id, u.Username, u.Role, u.IsActive, u.CreatedAt, u.LastLoginAt,
                _context.Tickets.Count(t =>
                    (t.Status == TicketStatus.Open || t.Status == TicketStatus.InProgress)
                    && (u.Role == UserRole.Customer ? t.CreatedByUserId == u.Id : t.AssignedToUserId == u.Id))))
            .ToListAsync(cancellationToken);
    }
}
