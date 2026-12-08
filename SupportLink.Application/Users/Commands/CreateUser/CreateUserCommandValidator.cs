using FluentValidation;
using SupportLink.Application.Common.Validation;

namespace SupportLink.Application.Users.Commands.CreateUser;

public sealed class CreateUserCommandValidator : AbstractValidator<CreateUserCommand>
{
    public CreateUserCommandValidator()
    {
        RuleFor(x => x.Username).ValidUsername();
        RuleFor(x => x.Password).StrongPassword();
        RuleFor(x => x.Role).IsInEnum().WithMessage("Rol sadece 'User' veya 'Admin' olabilir.");
    }
}
