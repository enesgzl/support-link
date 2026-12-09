using MediatR;
using SupportLink.Application.TicketComments.Common;

namespace SupportLink.Application.TicketComments.Queries.GetTicketComments;

public sealed record GetTicketCommentsQuery(Guid TicketId) : IRequest<List<TicketCommentDto>>;
