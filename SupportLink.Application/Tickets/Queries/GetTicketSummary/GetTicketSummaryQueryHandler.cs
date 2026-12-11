using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Queries.GetTicketSummary;

public sealed class GetTicketSummaryQueryHandler : IRequestHandler<GetTicketSummaryQuery, TicketSummaryDto>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public GetTicketSummaryQueryHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<TicketSummaryDto> Handle(GetTicketSummaryQuery request, CancellationToken cancellationToken)
    {
        var query = _context.Tickets.AsNoTracking();
        if (!_currentUser.IsStaff)
            query = query.Where(t => t.CreatedByUserId == _currentUser.UserId);

        var byStatus = await query
            .GroupBy(t => t.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Status, x => x.Count, cancellationToken);

        var awaitingCustomer = await query.CountAsync(
            t => (t.Status == TicketStatus.Open || t.Status == TicketStatus.InProgress) && t.LastPublicReplyByStaff,
            cancellationToken);

        StaffTicketSummaryDto? staff = null;
        if (_currentUser.IsStaff)
        {
            Task<int> CountView(TicketView view) =>
                query.WhereView(view, _currentUser.UserId).CountAsync(cancellationToken);

            staff = new StaffTicketSummaryDto(
                await CountView(TicketView.Unassigned), await CountView(TicketView.Breached),
                await CountView(TicketView.Mine), await CountView(TicketView.AwaitingStaff));
        }

        int Count(TicketStatus status) => byStatus.GetValueOrDefault(status);

        return new TicketSummaryDto(
            Count(TicketStatus.Open), Count(TicketStatus.InProgress),
            Count(TicketStatus.Resolved), Count(TicketStatus.Closed), awaitingCustomer, staff);
    }
}
