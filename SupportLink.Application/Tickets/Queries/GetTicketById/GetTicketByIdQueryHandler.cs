using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Entities;

namespace SupportLink.Application.Tickets.Queries.GetTicketById;

public sealed class GetTicketByIdQueryHandler : IRequestHandler<GetTicketByIdQuery, TicketDto>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public GetTicketByIdQueryHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<TicketDto> Handle(GetTicketByIdQuery request, CancellationToken cancellationToken)
    {
        var query = _context.Tickets.AsNoTracking().Where(t => t.Id == request.TicketId);

        // Customer başkasının biletini açmaya çalışırsa 403 yerine 404 döner;
        // böylece bilet Id'lerinin var olup olmadığı dışarı sızmaz.
        if (!_currentUser.IsStaff)
            query = query.Where(t => t.CreatedByUserId == _currentUser.UserId);

        return await query.Select(TicketDto.Projection).FirstOrDefaultAsync(cancellationToken)
               ?? throw new NotFoundException(nameof(Ticket), request.TicketId);
    }
}
