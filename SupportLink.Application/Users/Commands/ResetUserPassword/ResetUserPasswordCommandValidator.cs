using FluentValidation;
using SupportLink.Application.Common.Validation;

namespace SupportLink.Application.Users.Commands.ResetUserPassword;

public sealed class ResetUserPasswordCommandValidator : AbstractValidator<ResetUserPasswordCommand>
{
    public ResetUserPasswordCommandValidator()
    {
        RuleFor(x => x.NewPassword).StrongPassword();
    }
}
