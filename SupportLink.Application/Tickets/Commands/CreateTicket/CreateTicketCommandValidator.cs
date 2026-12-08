using FluentValidation;

namespace SupportLink.Application.Tickets.Commands.CreateTicket;

public class CreateTicketCommandValidator : AbstractValidator<CreateTicketCommand>
{
    public CreateTicketCommandValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Bilet başlığı boş bırakılamaz.")
            .MaximumLength(100).WithMessage("Bilet başlığı en fazla 100 karakter olabilir.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Açıklama alanı boş bırakılamaz.");

        RuleFor(x => x.Priority)
            .IsInEnum()
            .WithMessage("Öncelik sadece 'Low', 'Normal', 'High' veya 'Critical' değerlerini alabilir.");
    }
}