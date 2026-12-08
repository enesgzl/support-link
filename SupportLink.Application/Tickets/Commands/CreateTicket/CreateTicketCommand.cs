using MediatR;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Tickets.Commands.CreateTicket;

// IRequest<Guid> : Bu işlem bittiğinde geriye oluşturulan biletin ID'sini (Guid) dönecek diyoruz.
public class CreateTicketCommand : IRequest<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TicketPriority Priority { get; set; } = TicketPriority.Normal;
}