using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SupportLink.Api.Services;
using SupportLink.Application.Common.Models;
using SupportLink.Application.Tickets.Commands.AssignTicket;
using SupportLink.Application.Tickets.Commands.CreateTicket;
using SupportLink.Application.Tickets.Commands.DeleteTicket;
using SupportLink.Application.Tickets.Commands.UpdateTicketStatus;
using SupportLink.Application.Tickets.Common;
using SupportLink.Application.Tickets.Queries.GetTicketById;
using SupportLink.Application.Tickets.Queries.GetTickets;
using SupportLink.Domain.Enums;

namespace SupportLink.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TicketsController : ControllerBase
{
    private readonly ISender _sender;

    public TicketsController(ISender sender)
    {
        _sender = sender;
    }

    /// <summary>Biletleri listeler. Customer yalnızca kendi biletlerini, destek ekibi (Admin/Agent) şirketin tüm biletlerini görür.</summary>
    [HttpGet]
    [ProducesResponseType<PagedResult<TicketDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<TicketDto>>> GetAll([FromQuery] GetTicketsQuery query, CancellationToken cancellationToken)
    {
        return Ok(await _sender.Send(query, cancellationToken));
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType<TicketDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TicketDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        return Ok(await _sender.Send(new GetTicketByIdQuery(id), cancellationToken));
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Create([FromBody] CreateTicketCommand command, CancellationToken cancellationToken)
    {
        var ticketId = await _sender.Send(command, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = ticketId },
            new { Id = ticketId, Message = "Bilet başarıyla oluşturuldu." });
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = AuthorizationRoles.Staff)]
    [ProducesResponseType<TicketDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TicketDto>> UpdateStatus(Guid id, [FromBody] UpdateTicketStatusRequest request, CancellationToken cancellationToken)
    {
        return Ok(await _sender.Send(new UpdateTicketStatusCommand(id, request.Status), cancellationToken));
    }

    [HttpPatch("{id:guid}/assign")]
    [Authorize(Roles = AuthorizationRoles.Staff)]
    [ProducesResponseType<TicketDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TicketDto>> Assign(Guid id, [FromBody] AssignTicketRequest request, CancellationToken cancellationToken)
    {
        return Ok(await _sender.Send(new AssignTicketCommand(id, request.AssigneeUserId), cancellationToken));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = AuthorizationRoles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _sender.Send(new DeleteTicketCommand(id), cancellationToken);
        return NoContent();
    }
}

// İstek gövdeleri (Id URL'den geldiği için komutlardan ayrı tutulur)
public sealed record UpdateTicketStatusRequest(TicketStatus Status);
public sealed record AssignTicketRequest(Guid? AssigneeUserId);
