using MediatR;
using SupportLink.Application.TicketComments.Common;

namespace SupportLink.Application.TicketComments.Commands.AddTicketComment;

public sealed record AddTicketCommentCommand(
    Guid TicketId,
    string Body,
    bool IsInternal
) : IRequest<TicketCommentDto>;
