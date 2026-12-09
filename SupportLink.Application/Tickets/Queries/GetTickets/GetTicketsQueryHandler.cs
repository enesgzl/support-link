using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Models;
using SupportLink.Application.Tickets.Common;

namespace SupportLink.Application.Tickets.Queries.GetTickets;

public class GetTicketsQueryHandler : IRequestHandler<GetTicketsQuery, PagedResult<TicketDto>>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public GetTicketsQueryHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<PagedResult<TicketDto>> Handle(GetTicketsQuery request, CancellationToken cancellationToken)
    {
        // Global Query Filter sadece isteği atan şirketin biletlerini getirir.
        var query = _context.Tickets.AsNoTracking();

        // RBAC: Customer yalnızca kendi açtığı biletleri görür, destek ekibi (Admin/Agent) şirketin tüm biletlerini görür.
        if (!_currentUser.IsStaff)
            query = query.Where(t => t.CreatedByUserId == _currentUser.UserId);

        if (request.Status.HasValue)
            query = query.Where(t => t.Status == request.Status.Value);

        if (request.Priority.HasValue)
            query = query.Where(t => t.Priority == request.Priority.Value);

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderByDescending(t => t.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(TicketDto.Projection)
            .ToListAsync(cancellationToken);

        return new PagedResult<TicketDto>(items, request.Page, request.PageSize, totalCount);
    }
}
