using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SupportLink.Api.Services;
using SupportLink.Application.Users.Commands.CreateUser;
using SupportLink.Application.Users.Queries.GetAssignees;
using SupportLink.Application.Users.Queries.GetUsers;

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
}
