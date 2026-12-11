using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Models;
using SupportLink.Application.Common.Search;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Common;
using SupportLink.Domain.Enums;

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
        // Görünümler ekip içi bilgidir (atama, SLA)
        if (request.View.HasValue && !_currentUser.IsStaff)
            throw new ForbiddenException();

        // Global Query Filter sadece isteği atan şirketin biletlerini getirir.
        var query = _context.Tickets.AsNoTracking();

        // RBAC: Customer yalnızca kendi açtığı biletleri görür, destek ekibi (Admin/Agent) şirketin tüm biletlerini görür.
        if (!_currentUser.IsStaff)
            query = query.Where(t => t.CreatedByUserId == _currentUser.UserId);

        if (request.Status.HasValue)
            query = query.Where(t => t.Status == request.Status.Value);

        if (request.Priority.HasValue)
            query = query.Where(t => t.Priority == request.Priority.Value);

        if (request.Group == TicketGroup.Active)
            query = query.Where(t => t.Status == TicketStatus.Open || t.Status == TicketStatus.InProgress);
        else if (request.Group == TicketGroup.Replied)
            query = query.Where(t => (t.Status == TicketStatus.Open || t.Status == TicketStatus.InProgress) && t.LastPublicReplyByStaff);
        else if (request.Group == TicketGroup.Done)
            query = query.Where(t => t.Status == TicketStatus.Resolved || t.Status == TicketStatus.Closed);

        if (request.View.HasValue)
            query = query.WhereView(request.View.Value, _currentUser.UserId);

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = ApplySearch(query, request.Search);

        var totalCount = await query.CountAsync(cancellationToken);

        var ordered = request.Sort == TicketSort.Activity
            ? query.OrderByDescending(t => t.LastActivityAt).ThenByDescending(t => t.Number)
            : query.OrderByDescending(t => t.CreatedAt).ThenByDescending(t => t.Number);

        var items = await ordered
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .SelectDto(_context.Users)
            .ToListAsync(cancellationToken);

        return new PagedResult<TicketDto>(items, request.Page, request.PageSize, totalCount);
    }

    // "1024" ya da "#1024" talep numarasıyla eşleşir; diğer her şey başlıkta aranır
    private static IQueryable<Domain.Entities.Ticket> ApplySearch(IQueryable<Domain.Entities.Ticket> query, string search)
    {
        var trimmed = search.Trim().TrimStart('#');
        var pattern = LikePattern.Contains(SearchText.Normalize(trimmed));

        if (int.TryParse(trimmed, out var number))
            return query.Where(t => t.Number == number || EF.Functions.Like(t.SearchTitle, pattern, LikePattern.Escape));

        return query.Where(t => EF.Functions.Like(t.SearchTitle, pattern, LikePattern.Escape));
    }
}
