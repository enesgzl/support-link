using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Infrastructure.Authentication;
using SupportLink.Infrastructure.Persistence;
using SupportLink.Infrastructure.Persistence.Interceptors;
using SupportLink.Infrastructure.Security;

namespace SupportLink.Infrastructure;

public static class DependencyInjection
{
    // Program.cs içinde: builder.Services.AddInfrastructure(builder.Configuration);  (Faz 4'te bağlanacak)
    // NOT: ITenantProvider ve ICurrentUser HttpContext'e bağlı olduğu için Api katmanında kaydedilir.
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        // JWT ayarları: eksik veya zayıfsa uygulama hiç ayağa kalkmaz (fail fast)
        services.AddOptions<JwtSettings>()
            .Bind(configuration.GetSection(JwtSettings.SectionName))
            .Validate(s => Encoding.UTF8.GetByteCount(s.Secret ?? string.Empty) >= 32,
                "JwtSettings:Secret en az 32 byte olmalıdır.")
            .Validate(s => !string.IsNullOrWhiteSpace(s.Issuer) && !string.IsNullOrWhiteSpace(s.Audience),
                "JwtSettings:Issuer ve JwtSettings:Audience boş olamaz.")
            .Validate(s => s.ExpiryMinutes > 0, "JwtSettings:ExpiryMinutes pozitif olmalıdır.")
            .ValidateOnStart();

        // Veritabanı
        services.AddScoped<AuditInterceptor>();
        services.AddDbContext<AppDbContext>((sp, options) =>
        {
            options.UseSqlite(configuration.GetConnectionString("DefaultConnection"));
            options.AddInterceptors(sp.GetRequiredService<AuditInterceptor>());
        });
        services.AddScoped<IAppDbContext>(sp => sp.GetRequiredService<AppDbContext>());

        // Güvenlik
        services.AddSingleton<IJwtProvider, JwtProvider>();
        services.AddSingleton<IPasswordHasher, PasswordHasher>();

        return services;
    }
}
