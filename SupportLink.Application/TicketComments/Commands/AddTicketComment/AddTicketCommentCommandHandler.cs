using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportLink.Application.Common.Exceptions;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.TicketComments.Common;
using SupportLink.Domain.Entities;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.TicketComments.Commands.AddTicketComment;

public sealed class AddTicketCommentCommandHandler : IRequestHandler<AddTicketCommentCommand, TicketCommentDto>
{
    private readonly IAppDbContext _context;
    private readonly ICurrentUser _currentUser;

    public AddTicketCommentCommandHandler(IAppDbContext context, ICurrentUser currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<TicketCommentDto> Handle(AddTicketCommentCommand request, CancellationToken cancellationToken)
    {
        // İç not yalnızca destek ekibine özel
        if (request.IsInternal && !_currentUser.IsStaff)
            throw new ForbiddenException("İç not ekleme yetkiniz yok.");

        var ticket = await _context.GetAccessibleTicketAsync(_currentUser, request.TicketId, track: true, cancellationToken);

        if (ticket.Status == TicketStatus.Closed)
            throw new ConflictException("Kapalı bir bilete yorum eklenemez.");

        // Müşteri çözülmüş bilete yazarsa sorun devam ediyor demektir: bilet yeniden işleme alınır
        if (!_currentUser.IsStaff && ticket.Status == TicketStatus.Resolved)
        {
            ticket.Status = TicketStatus.InProgress;
            ticket.ResolvedAt = null;
        }

        var author = await _context.Users.AsNoTracking()
                         .Where(u => u.Id == _currentUser.UserId)
                         .Select(u => new { u.Username, u.Role })
                         .FirstOrDefaultAsync(cancellationToken)
                     ?? throw new ForbiddenException();

        // Açık mesajlar müşterinin de gördüğü hareketlerdir; iç notlar bu alanlara dokunmaz
        if (!request.IsInternal)
        {
            ticket.LastActivityAt = DateTime.UtcNow;
            ticket.LastPublicReplyByStaff = _currentUser.IsStaff;
        }

        var comment = new TicketComment
        {
            TenantId = ticket.TenantId,
            TicketId = ticket.Id,
            AuthorUserId = _currentUser.UserId,
            Body = request.Body.Trim(),
            IsInternal = request.IsInternal
        };

        _context.TicketComments.Add(comment);
        await _context.SaveChangesAsync(cancellationToken);

        return new TicketCommentDto(comment.Id, comment.TicketId, comment.AuthorUserId,
            author.Username, author.Role, comment.Body, comment.IsInternal, comment.CreatedAt);
    }
}
