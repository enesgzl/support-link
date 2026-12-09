using Microsoft.EntityFrameworkCore;
using SupportLink.Domain.Entities;

namespace SupportLink.Application.Common.Interfaces;

public interface IAppDbContext
{
    DbSet<Tenant> Tenants { get; set; }
    DbSet<User> Users { get; set; }
    DbSet<Ticket> Tickets { get; set; }
    DbSet<TicketComment> TicketComments { get; set; }
    DbSet<AuditLog> AuditLogs { get; set; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken);
}
