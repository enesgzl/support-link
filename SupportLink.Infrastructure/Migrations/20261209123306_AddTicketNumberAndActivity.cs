using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SupportLink.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddTicketNumberAndActivity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "LastActivityAt",
                table: "Tickets",
                type: "TEXT",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<bool>(
                name: "LastPublicReplyByStaff",
                table: "Tickets",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "Number",
                table: "Tickets",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "SearchTitle",
                table: "Tickets",
                type: "TEXT",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            // Numara benzersiz indeksten önce doldurulmalı (yoksa tüm satırlar 0 ile çakışır)
            // Mevcut talepleri şirket içinde oluşturulma sırasına göre numaralandır (#1001, #1002...)
            migrationBuilder.Sql("UPDATE \"Tickets\" SET \"Number\" = (SELECT x.rn FROM (SELECT \"Id\", ROW_NUMBER() OVER (PARTITION BY \"TenantId\" ORDER BY \"CreatedAt\", \"Id\") + 1000 AS rn FROM \"Tickets\") AS x WHERE x.\"Id\" = \"Tickets\".\"Id\");");

            // Arama başlığı (SearchText.Normalize'ın SQL karşılığı)
            migrationBuilder.Sql("UPDATE \"Tickets\" SET \"SearchTitle\" = lower(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(trim(\"Title\"), 'Ç', 'c'), 'ç', 'c'), 'Ş', 's'), 'ş', 's'), 'Ğ', 'g'), 'ğ', 'g'), 'İ', 'i'), 'I', 'i'), 'ı', 'i'), 'Ö', 'o'), 'ö', 'o'), 'Ü', 'u'), 'ü', 'u'));");

            // Son hareket: güncellenme/oluşturulma zamanı ile son açık (iç not olmayan) yorumun en yenisi
            migrationBuilder.Sql("UPDATE \"Tickets\" SET \"LastActivityAt\" = max(COALESCE(\"UpdatedAt\", \"CreatedAt\"), COALESCE((SELECT MAX(c.\"CreatedAt\") FROM \"TicketComments\" AS c WHERE c.\"TicketId\" = \"Tickets\".\"Id\" AND c.\"IsInternal\" = 0), \"CreatedAt\"));");

            // Son açık yorumu destek ekibi (Admin/Agent) mi yazdı
            migrationBuilder.Sql("UPDATE \"Tickets\" SET \"LastPublicReplyByStaff\" = COALESCE((SELECT u.\"Role\" IN ('Admin', 'Agent') FROM \"TicketComments\" AS c JOIN \"Users\" AS u ON u.\"Id\" = c.\"AuthorUserId\" WHERE c.\"TicketId\" = \"Tickets\".\"Id\" AND c.\"IsInternal\" = 0 ORDER BY c.\"CreatedAt\" DESC LIMIT 1), 0);");

            migrationBuilder.CreateIndex(
                name: "IX_Tickets_TenantId_Number",
                table: "Tickets",
                columns: new[] { "TenantId", "Number" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Tickets_TenantId_Number",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "LastActivityAt",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "LastPublicReplyByStaff",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "Number",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "SearchTitle",
                table: "Tickets");
        }
    }
}
