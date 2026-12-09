using System.Text;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Hangfire;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using SupportLink.Api.Services;
using SupportLink.Application;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Application.Common.Security;
using SupportLink.Infrastructure;
using SupportLink.Infrastructure.Authentication;
using SupportLink.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

// 1. KATMANLAR
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

// 2. İSTEĞE BAĞLI KİMLİK BİLGİLERİ (HttpContext'e bağlı oldukları için Api katmanında)
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ITenantProvider, CurrentTenantProvider>();
builder.Services.AddScoped<ICurrentUser, CurrentUser>();

// 3. HATA YÖNETİMİ
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

// 4. JWT KİMLİK DOĞRULAMA
// Ayarlar Infrastructure'daki JwtSettings ile aynı kaynaktan okunur (Secret: user-secrets / ortam değişkeni)
var jwtSettings = builder.Configuration.GetSection(JwtSettings.SectionName).Get<JwtSettings>() ?? new JwtSettings();

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // Claim isimlerini .NET'in uzun URI'lerine çevirme; AppClaimTypes ile birebir aynı kalsın
        options.MapInboundClaims = false;

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.Secret)),
            ValidateIssuer = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidateAudience = true,
            ValidAudience = jwtSettings.Audience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(1),
            NameClaimType = AppClaimTypes.Username,
            RoleClaimType = AppClaimTypes.Role // [Authorize(Roles = "Admin")] bu claim'e bakar
        };

        // Pasif yapılan ya da rolü/şifresi değişen kullanıcının eski token'ı hemen geçersiz olsun
        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = async context =>
            {
                var validator = context.HttpContext.RequestServices.GetRequiredService<SessionValidator>();
                if (context.Principal is null
                    || !await validator.IsValidAsync(context.Principal, context.HttpContext.RequestAborted))
                {
                    context.Fail("Oturum artık geçerli değil.");
                }
            }
        };
    });
builder.Services.AddScoped<SessionValidator>();
builder.Services.AddAuthorization();

// 5. RATE LIMITING (Login / Register kaba kuvvet koruması + herkese açık uç noktalar)
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy(RateLimitPolicies.Auth, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    // Portal sayfaları şirket bilgisini sık okur; daha gevşek ama şirket kodlarının
    // toplu taranmasını zorlaştıracak bir sınır
    options.AddPolicy(RateLimitPolicies.Public, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 30,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    // Şirket araması: kullanıcı yazdıkça istek gider; ad listesinin toplu çekilmesini yavaşlatacak kadar sıkı
    options.AddPolicy(RateLimitPolicies.Search, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 60,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
});

// 6. HANGFIRE (ARKA PLAN GÖREVLERİ)
builder.Services.AddHangfire(configuration => configuration
    .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
    .UseSimpleAssemblyNameTypeSerializer()
    .UseRecommendedSerializerSettings()
    .UseInMemoryStorage());
builder.Services.AddHangfireServer();

// 7. CORS
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactApp", policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod());
});

// 8. CONTROLLER VE SWAGGER
builder.Services
    .AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter())); // Enum'lar "Critical" gibi metin olarak

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Login yanıtındaki token'ı yapıştırın ('Bearer' yazmanıza gerek yok).",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// Geliştirme ortamında bekleyen migration'ları otomatik uygula
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.Migrate();
}

// --- MIDDLEWARE PIPELINE (SIRA ÖNEMLİDİR) ---
// Hatalar GlobalExceptionHandler'da loglanır; ExceptionHandlerMiddleware'in tekrar eden
// "fail" logu appsettings.json'da kapatıldı.
app.UseExceptionHandler();

// Geliştirmede yalnızca http (5088) kullanılıyor; HTTPS yönlendirmesi diğer ortamlarda aktif
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.UseCors("ReactApp");

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    app.UseHangfireDashboard(); // Sadece geliştirme ortamında (ve yalnızca localhost'tan) erişilebilir
}

app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

app.MapControllers();

RecurringJob.AddOrUpdate<SlaMonitorJob>("sla-check-job", job => job.Execute(), "* * * * *");

app.Run();
