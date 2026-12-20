using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CalendarApi.Migrations
{
    /// <inheritdoc />
    public partial class AddUsers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Edited by hand: defaultValue is 1 instead of 0, so rows that already
            // exist belong to user 1 (Mason). User 0 does not exist.
            migrationBuilder.AddColumn<long>(
                name: "CreatedById",
                table: "TodoItems",
                type: "bigint",
                nullable: false,
                defaultValue: 1L);

            migrationBuilder.AddColumn<long>(
                name: "UserId",
                table: "FoodEntries",
                type: "bigint",
                nullable: false,
                defaultValue: 1L);

            migrationBuilder.AddColumn<string>(
                name: "Color",
                table: "CalendarEvents",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "CreatedById",
                table: "CalendarEvents",
                type: "bigint",
                nullable: false,
                defaultValue: 1L);

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Color = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "Color", "Name" },
                values: new object[,]
                {
                    { 1L, "#1F5C84", "Mason" },
                    { 2L, "#8C2F4B", "Mallory" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_TodoItems_CreatedById",
                table: "TodoItems",
                column: "CreatedById");

            migrationBuilder.CreateIndex(
                name: "IX_FoodEntries_UserId",
                table: "FoodEntries",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_CalendarEvents_CreatedById",
                table: "CalendarEvents",
                column: "CreatedById");

            migrationBuilder.AddForeignKey(
                name: "FK_CalendarEvents_Users_CreatedById",
                table: "CalendarEvents",
                column: "CreatedById",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_FoodEntries_Users_UserId",
                table: "FoodEntries",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_TodoItems_Users_CreatedById",
                table: "TodoItems",
                column: "CreatedById",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CalendarEvents_Users_CreatedById",
                table: "CalendarEvents");

            migrationBuilder.DropForeignKey(
                name: "FK_FoodEntries_Users_UserId",
                table: "FoodEntries");

            migrationBuilder.DropForeignKey(
                name: "FK_TodoItems_Users_CreatedById",
                table: "TodoItems");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropIndex(
                name: "IX_TodoItems_CreatedById",
                table: "TodoItems");

            migrationBuilder.DropIndex(
                name: "IX_FoodEntries_UserId",
                table: "FoodEntries");

            migrationBuilder.DropIndex(
                name: "IX_CalendarEvents_CreatedById",
                table: "CalendarEvents");

            migrationBuilder.DropColumn(
                name: "CreatedById",
                table: "TodoItems");

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "FoodEntries");

            migrationBuilder.DropColumn(
                name: "Color",
                table: "CalendarEvents");

            migrationBuilder.DropColumn(
                name: "CreatedById",
                table: "CalendarEvents");
        }
    }
}
