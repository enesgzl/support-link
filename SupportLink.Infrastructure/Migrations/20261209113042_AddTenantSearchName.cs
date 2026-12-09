using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SupportLink.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddTenantSearchName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SearchName",
                table: "Tenants",
                type: "TEXT",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            // Mevcut şirketlerin arama adını doldur (SearchText.Normalize'ın SQL karşılığı:
            // Türkçe karakterler sadeleşir, sonra küçük harfe çevrilir). Yeni kayıtları uygulama doldurur.
            migrationBuilder.Sql(
                "UPDATE \"Tenants\" SET \"SearchName\" = lower(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(trim(\"Name\"), 'Ç', 'c'), 'ç', 'c'), 'Ş', 's'), 'ş', 's'), 'Ğ', 'g'), 'ğ', 'g'), 'İ', 'i'), 'I', 'i'), 'ı', 'i'), 'Ö', 'o'), 'ö', 'o'), 'Ü', 'u'), 'ü', 'u'));");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SearchName",
                table: "Tenants");
        }
    }
}
