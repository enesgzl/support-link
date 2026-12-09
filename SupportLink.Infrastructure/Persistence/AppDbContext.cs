using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using SupportLink.Application.Common.Interfaces;
using SupportLink.Domain.Entities;

namespace SupportLink.Infrastructure.Persistence;

public class AppDbContext : DbContext, IAppDbContext
{
    private readonly ITenantProvider _tenantProvider;

    public AppDbContext(DbContextOptions<AppDbContext> options, ITenantProvider tenantProvider)
        : base(options)
    {
        _tenantProvider = tenantProvider;
    }

    public DbSet<Tenant> Tenants { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Ticket> Tickets { get; set; }
    public DbSet<TicketComment> TicketComments { get; set; }
    public DbSet<AuditLog> AuditLogs { get; set; }

    // Global filtrelerde kullanılır; EF Core bu değeri her sorguda yeniden okur.
    private Guid CurrentTenantId => _tenantProvider.TenantId;

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        // SQLite tarihleri saat dilimi bilgisi olmadan saklar. Uygulama her zaman UTC yazdığı için
        // okunan değerleri UTC olarak işaretliyoruz; böylece JSON'da "Z" ekiyle döner ve
        // frontend yerel saate doğru çevirir.
        configurationBuilder.Properties<DateTime>().HaveConversion<UtcDateTimeConverter>();
        configurationBuilder.Properties<DateTime?>().HaveConversion<UtcDateTimeConverter>();
    }

    private sealed class UtcDateTimeConverter : ValueConverter<DateTime, DateTime>
    {
        public UtcDateTimeConverter()
            : base(
                v => v.Kind == DateTimeKind.Utc ? v : v.ToUniversalTime(),
                v => DateTime.SpecifyKind(v, DateTimeKind.Utc))
        {
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Persistence/Configurations altındaki tüm IEntityTypeConfiguration sınıfları
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        // İZOLASYON DUVARI (Global Query Filter)
        // Her sorgu yalnızca isteği atan şirketin verilerini döndürür.
        // Bilinçli olarak aşmak için .IgnoreQueryFilters() kullanılır (Login ve SLA job'u gibi).
        modelBuilder.Entity<User>()
            .HasQueryFilter(u => u.TenantId == CurrentTenantId);

        modelBuilder.Entity<Ticket>()
            .HasQueryFilter(t => t.TenantId == CurrentTenantId && !t.IsDeleted);

        modelBuilder.Entity<TicketComment>()
            .HasQueryFilter(c => c.TenantId == CurrentTenantId);

        modelBuilder.Entity<AuditLog>()
            .HasQueryFilter(a => a.TenantId == CurrentTenantId);

        // Tenant tablosu filtrelenmez: Login ve Register şirket koduyla arama yapar.
    }
}
