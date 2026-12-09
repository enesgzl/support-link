using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.TicketComments.Common;

namespace SupportLink.Application.TicketComments.Queries.GetTicketComments;

public sealed class GetTicketCommentsQueryHandler : IRequestHandler<GetTicketCommentsQuery, List<TicketCommentDto>>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public GetTicketCommentsQueryHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<List<TicketCommentDto>> Handle(GetTicketCommentsQuery request, CancellationToken cancellationToken)
    {
        // Bilete erişim yoksa 404 (Customer yalnızca kendi biletleri)
        await _context.GetAccessibleTicketAsync(_currentUser, request.TicketId, track: false, cancellationToken);

        var query = _context.TicketComments.AsNoTracking().Where(c => c.TicketId == request.TicketId);

        // Müşteriye iç notlar hiç gönderilmez
        if (!_currentUser.IsStaff)
            query = query.Where(c => !c.IsInternal);

        // Sıralama join'den sonra yapılır; join öncesi sıralama SQL'de korunmaz
        return await query
            .Join(_context.Users, c => c.AuthorUserId, u => u.Id, (c, u) => new { Comment = c, Author = u })
            .OrderBy(x => x.Comment.CreatedAt)
            .Select(x => new TicketCommentDto(
                x.Comment.Id, x.Comment.TicketId, x.Comment.AuthorUserId,
                x.Author.Username, x.Author.Role,
                x.Comment.Body, x.Comment.IsInternal, x.Comment.CreatedAt))
            .ToListAsync(cancellationToken);
    }
}
