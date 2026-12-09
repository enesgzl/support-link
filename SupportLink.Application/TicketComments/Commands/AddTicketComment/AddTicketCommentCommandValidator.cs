using FluentValidation;

namespace SupportLink.Application.TicketComments.Commands.AddTicketComment;

public sealed class AddTicketCommentCommandValidator : AbstractValidator<AddTicketCommentCommand>
{
    public const int MaxBodyLength = 4000;

    public AddTicketCommentCommandValidator()
    {
        RuleFor(x => x.Body)
            .Must(b => !string.IsNullOrWhiteSpace(b)).WithMessage("Yorum boş bırakılamaz.")
            .MaximumLength(MaxBodyLength).WithMessage($"Yorum en fazla {MaxBodyLength} karakter olabilir.");
    }
}
