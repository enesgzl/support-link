using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using SupportLink.Application.Common.Interfaces;

namespace SupportLink.Infrastructure.Persistence;

// Yalnızca "dotnet ef migrations ..." komutları için kullanılır.
// Böylece migration üretimi Api'nin başlangıç kodundan (HttpContext, Hangfire vb.) bağımsız çalışır.
// Örnek:  dotnet ef migrations add <Ad> --project SupportLink.Infrastructure --startup-project SupportLink.Infrastructure
public sealed class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite("Data Source=supportlink.db")
            .Options;

        return new AppDbContext(options, new DesignTimeTenantProvider());
    }

    private sealed class DesignTimeTenantProvider : ITenantProvider
    {
        public Guid TenantId => Guid.Empty;
    }
}
