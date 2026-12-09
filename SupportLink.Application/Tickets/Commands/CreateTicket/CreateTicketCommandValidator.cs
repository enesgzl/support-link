using FluentValidation;
using SupportLink.Application.Tickets.Common;

namespace SupportLink.Application.Tickets.Commands.CreateTicket;

public class CreateTicketCommandValidator : AbstractValidator<CreateTicketCommand>
{
    public CreateTicketCommandValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Bilet başlığı boş bırakılamaz.")
            .MaximumLength(TicketLimits.TitleMaxLength).WithMessage($"Bilet başlığı en fazla {TicketLimits.TitleMaxLength} karakter olabilir.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Açıklama alanı boş bırakılamaz.")
            .MaximumLength(TicketLimits.DescriptionMaxLength)
                .WithMessage($"Açıklama en fazla {TicketLimits.DescriptionMaxLength} karakter olabilir.");

        RuleFor(x => x.Priority)
            .IsInEnum()
            .WithMessage("Öncelik sadece 'Low', 'Normal', 'High' veya 'Critical' değerlerini alabilir.");
    }
}