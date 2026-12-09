using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SupportLink.Api.Services;
using SupportLink.Application.Users.Commands.ChangeUserRole;
using SupportLink.Application.Users.Commands.CreateUser;
using SupportLink.Application.Users.Commands.ResetUserPassword;
using SupportLink.Application.Users.Commands.SetUserActive;
using SupportLink.Application.Users.Queries.GetAssignees;
using SupportLink.Application.Users.Queries.GetUsers;
using SupportLink.Domain.Enums;

namespace SupportLink.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // Rol kuralları uç nokta bazında (sınıf + metot rolleri VE ile birleştiği için)
public class UsersController : ControllerBase
{
    private readonly ISender _sender;

    public UsersController(ISender sender)
    {
        _sender = sender;
    }

    /// <summary>Şirketteki tüm kullanıcıları listeler (Admin).</summary>
    [HttpGet]
    [Authorize(Roles = AuthorizationRoles.Admin)]
    [ProducesResponseType<List<UserDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<UserDto>>> GetAll(CancellationToken cancellationToken)
    {
        return Ok(await _sender.Send(new GetUsersQuery(), cancellationToken));
    }

    /// <summary>Bilet atanabilecek destek ekibini (Admin + Agent) listeler.</summary>
    [HttpGet("assignees")]
    [Authorize(Roles = AuthorizationRoles.Staff)]
    [ProducesResponseType<List<AssigneeDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<AssigneeDto>>> GetAssignees(CancellationToken cancellationToken)
    {
        return Ok(await _sender.Send(new GetAssigneesQuery(), cancellationToken));
    }

    /// <summary>Şirkete yeni kullanıcı ekler (Admin).</summary>
    [HttpPost]
    [Authorize(Roles = AuthorizationRoles.Admin)]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Create([FromBody] CreateUserCommand command, CancellationToken cancellationToken)
    {
        var userId = await _sender.Send(command, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, new { Id = userId });
    }

    /// <summary>Kullanıcıyı aktif/pasif yapar (Admin). Pasif kullanıcının oturumu hemen kapanır.</summary>
    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = AuthorizationRoles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> SetActive(Guid id, [FromBody] SetUserActiveRequest request, CancellationToken cancellationToken)
    {
        await _sender.Send(new SetUserActiveCommand(id, request.IsActive), cancellationToken);
        return NoContent();
    }

    /// <summary>Destek ekibindeki kullanıcının rolünü Agent/Admin olarak değiştirir (Admin).</summary>
    [HttpPatch("{id:guid}/role")]
    [Authorize(Roles = AuthorizationRoles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangeRole(Guid id, [FromBody] ChangeUserRoleRequest request, CancellationToken cancellationToken)
    {
        await _sender.Send(new ChangeUserRoleCommand(id, request.Role), cancellationToken);
        return NoContent();
    }

    /// <summary>Kullanıcıya geçici şifre verir (Admin). Kullanıcının açık oturumları kapanır.</summary>
    [HttpPost("{id:guid}/reset-password")]
    [Authorize(Roles = AuthorizationRoles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ResetPassword(Guid id, [FromBody] ResetUserPasswordRequest request, CancellationToken cancellationToken)
    {
        await _sender.Send(new ResetUserPasswordCommand(id, request.NewPassword), cancellationToken);
        return NoContent();
    }
}

public sealed record SetUserActiveRequest(bool IsActive);

public sealed record ChangeUserRoleRequest(UserRole Role);

public sealed record ResetUserPasswordRequest(string NewPassword);
