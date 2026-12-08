using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Common;

// Önceliğe göre çözüm süresi (SLA) kuralları
public static class SlaPolicy
{
    public static TimeSpan GetResolutionTime(TicketPriority priority) => priority switch
    {
        TicketPriority.Critical => TimeSpan.FromHours(4),
        TicketPriority.High => TimeSpan.FromHours(24),
        TicketPriority.Normal => TimeSpan.FromHours(48),
        TicketPriority.Low => TimeSpan.FromHours(72),
        _ => TimeSpan.FromHours(48)
    };

    public static DateTime CalculateDeadline(TicketPriority priority, DateTime createdAtUtc) =>
        createdAtUtc.Add(GetResolutionTime(priority));
}
