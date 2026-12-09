using FluentValidation;
using SupportLink.Domain.Enums;

namespace SupportLink.Application.Users.Commands.ChangeUserRole;

public sealed class ChangeUserRoleCommandValidator : AbstractValidator<ChangeUserRoleCommand>
{
    public ChangeUserRoleCommandValidator()
    {
        RuleFor(x => x.Role)
            .Must(r => r is UserRole.Agent or UserRole.Admin)
            .WithMessage("Rol yalnızca 'Agent' veya 'Admin' olabilir.");
    }
}
