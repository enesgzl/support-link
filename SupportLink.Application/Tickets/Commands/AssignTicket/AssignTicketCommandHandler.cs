using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Commands.AssignTicket;

public sealed class AssignTicketCommandHandler : IRequestHandler<AssignTicketCommand, TicketDto>
{
    private readonly IAppDbContext _context;
    private readonly ITenantProvider _tenantProvider;
    private readonly ICurrentUser _currentUser;

    public AssignTicketCommandHandler(IAppDbContext context, ITenantProvider tenantProvider, ICurrentUser currentUser)
    {
        _context = context;
        _tenantProvider = tenantProvider;
        _currentUser = currentUser;
    }

    public async Task<TicketDto> Handle(AssignTicketCommand request, CancellationToken cancellationToken)
    {
        if (!_currentUser.IsStaff)
            throw new ForbiddenException();

        var ticket = await _context.Tickets.FirstOrDefaultAsync(t => t.Id == request.TicketId, cancellationToken)
                     ?? throw new NotFoundException(nameof(Ticket), request.TicketId);

        if (request.AssigneeUserId is Guid assigneeId)
        {
            // Atanan kişi aynı şirkette, aktif ve destek ekibinden (Admin/Agent) olmalı; müşteriye bilet atanamaz
            var tenantId = _tenantProvider.TenantId;
            var assigneeExists = await _context.Users.AnyAsync(
                u => u.Id == assigneeId && u.TenantId == tenantId && u.IsActive
                     && (u.Role == UserRole.Admin || u.Role == UserRole.Agent),
                cancellationToken);

            if (!assigneeExists)
                throw new NotFoundException(nameof(User), assigneeId);

            // Açık bir bilet birine atanınca otomatik olarak "işlemde" durumuna geçer
            if (ticket.Status == TicketStatus.Open)
                ticket.Status = TicketStatus.InProgress;
        }

        if (ticket.AssignedToUserId != request.AssigneeUserId)
            ticket.LastActivityAt = DateTime.UtcNow;

        ticket.AssignedToUserId = request.AssigneeUserId;
        await _context.SaveChangesAsync(cancellationToken);

        return await _context.ReadTicketDtoAsync(ticket.Id, cancellationToken);
    }
}
