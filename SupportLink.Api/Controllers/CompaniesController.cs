using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SupportLink.Api.Services;
using SupportLink.Application.Companies.Queries.GetPublicCompany;
using SupportLink.Application.Companies.Queries.SearchCompanies;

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

    /// <summary>Ana sayfadaki şirket araması: ada ya da koda göre en fazla 8 aktif şirket (kod, ad).</summary>
    [HttpGet]
    [EnableRateLimiting(RateLimitPolicies.Search)]
    [ProducesResponseType<IReadOnlyList<PublicCompanyDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IReadOnlyList<PublicCompanyDto>>> Search(
        [FromQuery] string? search, CancellationToken cancellationToken)
    {
        return Ok(await _sender.Send(new SearchCompaniesQuery(search ?? string.Empty), cancellationToken));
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
