using FluentValidation;

namespace SupportLink.Application.Auth.Commands.Login;

public sealed class LoginCommandValidator : AbstractValidator<LoginCommand>
{
    public LoginCommandValidator()
    {
        RuleFor(x => x.CompanyCode).NotEmpty().WithMessage("Şirket kodu boş bırakılamaz.");
        RuleFor(x => x.Username).NotEmpty().WithMessage("Kullanıcı adı boş bırakılamaz.");
        RuleFor(x => x.Password).NotEmpty().WithMessage("Şifre boş bırakılamaz.");
    }
}
