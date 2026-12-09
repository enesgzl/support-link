using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SupportLink.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCustomerAndAgentRoles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Rol enum'u string olarak saklandığı için tablo yapısı değişmez;
            // yalnızca eski 'User' rolündeki kayıtlar yeni adı olan 'Customer'a taşınır.
            migrationBuilder.Sql("UPDATE \"Users\" SET \"Role\" = 'Customer' WHERE \"Role\" = 'User';");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Eski sürümde Agent rolü yoktu; en düşük yetki olan 'User'a indirilir.
            migrationBuilder.Sql("UPDATE \"Users\" SET \"Role\" = 'User' WHERE \"Role\" IN ('Customer', 'Agent');");
        }
    }
}
