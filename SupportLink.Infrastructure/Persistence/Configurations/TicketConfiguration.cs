using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SupportLink.Domain.Entities;

namespace SupportLink.Infrastructure.Persistence.Configurations;

public sealed class TicketConfiguration : IEntityTypeConfiguration<Ticket>
{
    public void Configure(EntityTypeBuilder<Ticket> builder)
    {
        builder.HasKey(t => t.Id);

        builder.Property(t => t.Title).IsRequired().HasMaxLength(100);
        builder.Property(t => t.SearchTitle).IsRequired().HasMaxLength(100);
        builder.Property(t => t.Description).IsRequired();
        builder.Property(t => t.Priority).HasConversion<string>().HasMaxLength(20);
        builder.Property(t => t.Status).HasConversion<string>().HasMaxLength(20);

        builder.HasOne<Tenant>()
            .WithMany()
            .HasForeignKey(t => t.TenantId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(t => t.CreatedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(t => t.AssignedToUserId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        // Talep numarası şirket içinde benzersiz (silinmiş talepler dahil; numara tekrar kullanılmaz)
        builder.HasIndex(t => new { t.TenantId, t.Number }).IsUnique();

        // Sık kullanılan sorgular için indeksler
        builder.HasIndex(t => new { t.TenantId, t.Status });             // Admin listesi / filtre
        builder.HasIndex(t => new { t.TenantId, t.CreatedByUserId });    // User'ın kendi biletleri
        builder.HasIndex(t => new { t.Status, t.SlaDeadline });          // SLA job'u
    }
}
