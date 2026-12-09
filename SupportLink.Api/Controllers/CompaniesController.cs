using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SupportLink.Api.Services;
using SupportLink.Application.Companies.Queries.GetPublicCompany;

namespace SupportLink.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[AllowAnonymous]
[EnableRateLimiting(RateLimitPolicies.Public)]
public class CompaniesController : ControllerBase
{
    private readonly ISender _sender;

    public CompaniesController(ISender sender)
    {
        _sender = sender;
    }

    /// <summary>Destek portalı için şirketin herkese açık bilgisini (kod, ad) döndürür.</summary>
    [HttpGet("{code}")]
    [ProducesResponseType<PublicCompanyDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PublicCompanyDto>> GetByCode(string code, CancellationToken cancellationToken)
    {
        return Ok(await _sender.Send(new GetPublicCompanyQuery(code), cancellationToken));
    }
}
