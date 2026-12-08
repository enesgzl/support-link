using System.Diagnostics;
using FluentValidation;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using SupportLink.Application.Common.Exceptions;

namespace SupportLink.Api.Services;

public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var (status, title, detail) = exception switch
        {
            ValidationException => (StatusCodes.Status400BadRequest, "Doğrulama Hatası", "Gönderilen veri kurallara uymuyor."),
            UnauthorizedException => (StatusCodes.Status401Unauthorized, "Kimlik Doğrulama Hatası", exception.Message),
            ForbiddenException => (StatusCodes.Status403Forbidden, "Yetkisiz İşlem", exception.Message),
            NotFoundException => (StatusCodes.Status404NotFound, "Kayıt Bulunamadı", exception.Message),
            ConflictException => (StatusCodes.Status409Conflict, "Çakışma", exception.Message),
            _ => (StatusCodes.Status500InternalServerError, "Sunucu Hatası", "Beklenmeyen bir hata oluştu.")
        };

        // İstemci kaynaklı (4xx) hatalar uyarı, sunucu hataları (5xx) error olarak loglanır
        if (status >= 500)
            _logger.LogError(exception, "Beklenmeyen hata: {Message}", exception.Message);
        else
            _logger.LogWarning("İstek reddedildi ({Status}): {Message}", status, exception.Message);

        var problemDetails = new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = detail,
            Instance = httpContext.Request.Path
        };

        problemDetails.Extensions["traceId"] = Activity.Current?.Id ?? httpContext.TraceIdentifier;

        if (exception is ValidationException validationException)
        {
            problemDetails.Extensions["errors"] = validationException.Errors
                .Select(e => new { e.PropertyName, e.ErrorMessage });
        }

        httpContext.Response.StatusCode = status;
        await httpContext.Response.WriteAsJsonAsync(problemDetails, cancellationToken);
        return true;
    }
}
