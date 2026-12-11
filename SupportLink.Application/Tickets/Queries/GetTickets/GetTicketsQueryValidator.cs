using FluentValidation;
using SupportLink.Application.Tickets.Common;

namespace SupportLink.Application.Tickets.Queries.GetTickets;

public sealed class GetTicketsQueryValidator : AbstractValidator<GetTicketsQuery>
{
    public GetTicketsQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithMessage("Sayfa numarası en az 1 olmalıdır.");
        RuleFor(x => x.PageSize).InclusiveBetween(1, 100).WithMessage("Sayfa boyutu 1-100 arasında olmalıdır.");
        RuleFor(x => x.Status).IsInEnum().When(x => x.Status.HasValue).WithMessage("Geçersiz durum filtresi.");
        RuleFor(x => x.Priority).IsInEnum().When(x => x.Priority.HasValue).WithMessage("Geçersiz öncelik filtresi.");
        RuleFor(x => x.Group).IsInEnum().When(x => x.Group.HasValue).WithMessage("Geçersiz grup filtresi.");
        RuleFor(x => x.View).IsInEnum().When(x => x.View.HasValue).WithMessage("Geçersiz görünüm filtresi.");
        RuleFor(x => x.Sort).IsInEnum().WithMessage("Geçersiz sıralama.");
        RuleFor(x => x.Search).MaximumLength(TicketLimits.SearchMaxLength)
            .WithMessage($"Arama en fazla {TicketLimits.SearchMaxLength} karakter olabilir.");
    }
}
