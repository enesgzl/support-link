using FluentValidation;
using SupportLink.Application.Common.Validation;

namespace SupportLink.Application.Auth.Commands.RegisterCustomer;

public sealed class RegisterCustomerCommandValidator : AbstractValidator<RegisterCustomerCommand>
{
    public RegisterCustomerCommandValidator()
    {
        RuleFor(x => x.CompanyCode).ValidCompanyCode();
        RuleFor(x => x.Username).ValidUsername();
        RuleFor(x => x.Password).StrongPassword();
    }
}
