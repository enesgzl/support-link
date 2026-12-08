using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Commands.CheckSla;

public class CheckSlaCommandHandler : IRequestHandler<CheckSlaCommand>
{
    private readonly IAppDbContext _context;

    public CheckSlaCommandHandler(IAppDbContext context)
    {
        _context = context;
    }

    public async Task Handle(CheckSlaCommand request, CancellationToken cancellationToken)
    {
        // DİKKAT: IgnoreQueryFilters() kullanarak Tenant duvarını arka plan görevi için aşıyoruz.
        // Aksi halde HTTP header olmadığı için hiçbir bilet bulamazdı.
        var breachedTickets = await _context.Tickets
            .IgnoreQueryFilters()
            // IgnoreQueryFilters soft delete filtresini de kapattığı için silinmişleri elle hariç tutuyoruz
            .Where(t => !t.IsDeleted
                        && (t.Status == TicketStatus.Open || t.Status == TicketStatus.InProgress)
                        && t.Priority != TicketPriority.Critical
                        && t.SlaDeadline < DateTime.UtcNow)
            .ToListAsync(cancellationToken);

        foreach (var ticket in breachedTickets)
        {
            // SLA süresi geçmiş biletleri otomatik olarak Kritik duruma alıyoruz.
            ticket.Priority = TicketPriority.Critical;
        }

        if (breachedTickets.Any())
        {
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}