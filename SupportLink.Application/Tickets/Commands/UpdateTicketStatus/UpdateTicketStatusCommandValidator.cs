using FluentValidation;

namespace SupportLink.Application.Tickets.Commands.UpdateTicketStatus;

public sealed class UpdateTicketStatusCommandValidator : AbstractValidator<UpdateTicketStatusCommand>
{
    public UpdateTicketStatusCommandValidator()
    {
        RuleFor(x => x.TicketId).NotEmpty();
        RuleFor(x => x.Status).IsInEnum()
            .WithMessage("Durum sadece 'Open', 'InProgress', 'Resolved' veya 'Closed' olabilir.");
    }
}
