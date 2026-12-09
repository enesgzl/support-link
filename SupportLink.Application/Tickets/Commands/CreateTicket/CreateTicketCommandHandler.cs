using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Tickets.Common;
using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Commands.CreateTicket;

public class CreateTicketCommandHandler : IRequestHandler<CreateTicketCommand, Guid>
{
    private readonly IAppDbContext _context;
    private readonly ITenantProvider _tenantProvider;
    private readonly ICurrentUser _currentUser;

    public CreateTicketCommandHandler(IAppDbContext context, ITenantProvider tenantProvider, ICurrentUser currentUser)
    {
        _context = context;
        _tenantProvider = tenantProvider;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateTicketCommand request, CancellationToken cancellationToken)
    {
        var now = DateTime.UtcNow;

        var ticket = new Ticket
        {
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Priority = request.Priority,
            Status = TicketStatus.Open,
            TenantId = _tenantProvider.TenantId,
            CreatedByUserId = _currentUser.UserId,
            CreatedAt = now,
            LastActivityAt = now,
            // SLA süresi önceliğe göre otomatik hesaplanır (SLA job'u bu alanı kontrol eder)
            SlaDeadline = SlaPolicy.CalculateDeadline(request.Priority, now)
        };

        _context.Tickets.Add(ticket);

        // Aynı anda iki talep aynı numarayı alırsa benzersiz indeks kaydı reddeder; numara yeniden hesaplanır
        for (var attempt = 1; ; attempt++)
        {
            ticket.Number = await _context.NextTicketNumberAsync(ticket.TenantId, cancellationToken);
            try
            {
                await _context.SaveChangesAsync(cancellationToken);
                return ticket.Id;
            }
            catch (DbUpdateException) when (attempt < 3)
            {
                // bir sonraki denemede yeni numara alınır
            }
        }
    }
}
