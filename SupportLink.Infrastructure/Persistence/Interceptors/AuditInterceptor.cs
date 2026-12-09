using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Diagnostics;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Common;
using SupportLink.Domain.Entities;

namespace SupportLink.Infrastructure.Persistence.Interceptors;

// Her SaveChanges çağrısında:
//  1) Güncellenen kayıtların UpdatedAt alanını doldurur,
//  2) Eklenen/güncellenen/silinen her kayıt için AuditLogs tablosuna bir satır yazar.
public sealed class AuditInterceptor : SaveChangesInterceptor
{
    // Log'a asla açık halde yazılmayacak alanlar
    private static readonly HashSet<string> SensitiveProperties = new() { nameof(User.PasswordHash), nameof(User.SecurityStamp) };
    private const string Mask = "***";

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        Converters = { new JsonStringEnumConverter() }
    };

    private readonly ITenantProvider _tenantProvider;
    private readonly ICurrentUser _currentUser;

    public AuditInterceptor(ITenantProvider tenantProvider, ICurrentUser currentUser)
    {
        _tenantProvider = tenantProvider;
        _currentUser = currentUser;
    }

    public override InterceptionResult<int> SavingChanges(DbContextEventData eventData, InterceptionResult<int> result)
    {
        if (eventData.Context is not null)
            WriteAuditEntries(eventData.Context);

        return base.SavingChanges(eventData, result);
    }

    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken cancellationToken = default)
    {
        if (eventData.Context is not null)
            WriteAuditEntries(eventData.Context);

        return base.SavingChangesAsync(eventData, result, cancellationToken);
    }

    private void WriteAuditEntries(DbContext context)
    {
        // Interceptor, EF'in kendi DetectChanges çağrısından ÖNCE çalışır.
        // Değişmiş kayıtların durumunu doğru görebilmek için elle tetikliyoruz.
        context.ChangeTracker.DetectChanges();

        var now = DateTime.UtcNow;
        var userId = _currentUser.UserId == Guid.Empty ? (Guid?)null : _currentUser.UserId;

        var entries = context.ChangeTracker.Entries<BaseEntity>()
            .Where(e => e.Entity is not AuditLog &&
                        e.State is EntityState.Added or EntityState.Modified or EntityState.Deleted)
            .ToList();

        var auditLogs = new List<AuditLog>(entries.Count);

        foreach (var entry in entries)
        {
            if (entry.State == EntityState.Modified)
                entry.Property(e => e.UpdatedAt).CurrentValue = now;

            auditLogs.Add(new AuditLog
            {
                TenantId = ResolveTenantId(entry.Entity),
                UserId = userId,
                TableName = entry.Metadata.GetTableName() ?? entry.Entity.GetType().Name,
                EntityId = entry.Entity.Id.ToString(),
                Action = entry.State.ToString(),
                CreatedAt = now,
                OldValues = entry.State is EntityState.Modified or EntityState.Deleted
                    ? Serialize(entry, useOriginal: true)
                    : null,
                NewValues = entry.State is EntityState.Added or EntityState.Modified
                    ? Serialize(entry, useOriginal: false)
                    : null
            });
        }

        if (auditLogs.Count > 0)
            context.Set<AuditLog>().AddRange(auditLogs);
    }

    // Log hangi şirkete ait? Önce kaydın kendisine bakılır; böylece HttpContext olmayan
    // arka plan görevlerinde (SLA job'u) de doğru şirkete yazılır.
    private Guid ResolveTenantId(BaseEntity entity) => entity switch
    {
        ITenantEntity tenantEntity => tenantEntity.TenantId,
        Tenant tenant => tenant.Id,
        _ => _tenantProvider.TenantId
    };

    private static string Serialize(EntityEntry entry, bool useOriginal)
    {
        var values = new Dictionary<string, object?>();

        foreach (var property in entry.Properties)
        {
            // Güncellemelerde yalnızca değişen alanları logla (okunabilirlik ve boyut için)
            if (entry.State == EntityState.Modified && !property.IsModified)
                continue;

            var name = property.Metadata.Name;
            values[name] = SensitiveProperties.Contains(name)
                ? Mask
                : useOriginal ? property.OriginalValue : property.CurrentValue;
        }

        return JsonSerializer.Serialize(values, JsonOptions);
    }
}
