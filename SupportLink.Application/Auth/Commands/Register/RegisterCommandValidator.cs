using FluentValidation;
using SupportLink.Application.Common.Validation;

namespace SupportLink.Application.Auth.Commands.Register;

public sealed class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        RuleFor(x => x.CompanyName)
            .NotEmpty().WithMessage("Şirket adı boş bırakılamaz.")
            .MaximumLength(100).WithMessage("Şirket adı en fazla 100 karakter olabilir.");

        RuleFor(x => x.CompanyCode).ValidCompanyCode();
        RuleFor(x => x.Username).ValidUsername();
        RuleFor(x => x.Password).StrongPassword();
    }
}
