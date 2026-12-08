using MediatR;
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
            // SLA süresi önceliğe göre otomatik hesaplanır (SLA job'u bu alanı kontrol eder)
            SlaDeadline = SlaPolicy.CalculateDeadline(request.Priority, now)
        };

        _context.Tickets.Add(ticket);
        await _context.SaveChangesAsync(cancellationToken);

        return ticket.Id;
    }
}
