using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Common;

// API'nin dışarıya döndürdüğü bilet modeli (entity doğrudan dışarı verilmez)
public sealed record TicketDto(
    Guid Id,
    int Number,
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
    string? CreatedByUsername,
    Guid? AssignedToUserId,
    string? AssignedToUsername,
    DateTime LastActivityAt,
    bool LastPublicReplyByStaff);

public static class TicketDtoQueries
{
    // Bileti DTO'ya çeviren, SQL'e çevrilebilen projeksiyon.
    // Kullanıcı adları alt sorguyla okunur; Users üzerindeki tenant filtresi alt sorguya da uygulanır.
    public static IQueryable<TicketDto> SelectDto(this IQueryable<Ticket> tickets, IQueryable<User> users) =>
        tickets.Select(t => new TicketDto(
            t.Id,
            t.Number,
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
            users.Where(u => u.Id == t.CreatedByUserId).Select(u => u.Username).FirstOrDefault(),
            t.AssignedToUserId,
            t.AssignedToUserId == null
                ? null
                : users.Where(u => u.Id == t.AssignedToUserId).Select(u => u.Username).FirstOrDefault(),
            t.LastActivityAt,
            t.LastPublicReplyByStaff));
}
