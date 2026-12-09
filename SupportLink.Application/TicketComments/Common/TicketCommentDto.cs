using SupportLink.Domain.Enums;

namespace SupportLink.Application.TicketComments.Common;

// Yazarın adı ve rolü de döner: arayüz yorumun destek ekibinden mi müşteriden mi geldiğini gösterebilsin
public sealed record TicketCommentDto(
    Guid Id,
    Guid TicketId,
    Guid AuthorUserId,
    string AuthorUsername,
    UserRole AuthorRole,
    string Body,
    bool IsInternal,
    DateTime CreatedAt);
