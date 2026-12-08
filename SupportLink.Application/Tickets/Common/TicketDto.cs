using System.Linq.Expressions;
using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Common;

// API'nin dışarıya döndürdüğü bilet modeli (entity doğrudan dışarı verilmez)
public sealed record TicketDto(
    Guid Id,
    string Title,
    string Description,
    TicketPriority Priority,
    TicketStatus Status,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    DateTime? SlaDeadline,
    DateTime? ResolvedAt,
    bool IsSlaBreached,
    Guid CreatedByUserId,
    Guid? AssignedToUserId)
{
    // EF Core sorgusunda SQL'e çevrilebilen projeksiyon
    public static readonly Expression<Func<Ticket, TicketDto>> Projection = t => new TicketDto(
        t.Id,
        t.Title,
        t.Description,
        t.Priority,
        t.Status,
        t.CreatedAt,
        t.UpdatedAt,
        t.SlaDeadline,
        t.ResolvedAt,
        (t.Status == TicketStatus.Open || t.Status == TicketStatus.InProgress)
            && t.SlaDeadline != null && t.SlaDeadline < DateTime.UtcNow,
        t.CreatedByUserId,
        t.AssignedToUserId);

    private static readonly Func<Ticket, TicketDto> Map = Projection.Compile();

    // Bellekteki bir entity'yi DTO'ya çevirir (komutlardan sonra dönüş için)
    public static TicketDto From(Ticket ticket) => Map(ticket);
}
