using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SupportLink.Api.Services;
using SupportLink.Application.Auth.Commands.ChangePassword;
using SupportLink.Application.Auth.Common;

namespace SupportLink.Api.Controllers;

// Giriş yapmış kullanıcının kendi hesabı (tüm roller).
// AuthController [AllowAnonymous] olduğu için ayrı tutulur.
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountController : ControllerBase
{
    private readonly ISender _sender;

    public AccountController(ISender sender)
    {
        _sender = sender;
    }

    /// <summary>Kendi şifresini değiştirir. Diğer oturumlar kapanır; yanıtta yeni token döner.</summary>
    [HttpPost("change-password")]
    [EnableRateLimiting(RateLimitPolicies.Auth)] // Mevcut şifrenin tahmin edilmesine karşı
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AuthResponse>> ChangePassword([FromBody] ChangePasswordCommand command, CancellationToken cancellationToken)
    {
        return Ok(await _sender.Send(command, cancellationToken));
    }
}
