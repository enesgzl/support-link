using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SupportLink.Domain.Entities;

namespace SupportLink.Infrastructure.Persistence.Configurations;

public sealed class TenantConfiguration : IEntityTypeConfiguration<Tenant>
{
    public void Configure(EntityTypeBuilder<Tenant> builder)
    {
        builder.HasKey(t => t.Id);

        builder.Property(t => t.Name).IsRequired().HasMaxLength(100);
        builder.Property(t => t.Code).IsRequired().HasMaxLength(30);
        builder.Property(t => t.SearchName).IsRequired().HasMaxLength(100);
        builder.Property(t => t.ApiKey).IsRequired().HasMaxLength(64);

        // Login'de şirket kodu ile arama yapıldığı için hem benzersiz hem indeksli
        builder.HasIndex(t => t.Code).IsUnique();
    }
}
