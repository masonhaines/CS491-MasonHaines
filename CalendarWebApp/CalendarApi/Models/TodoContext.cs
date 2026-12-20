using Microsoft.EntityFrameworkCore;

namespace CalendarApi.Models;

// This class represents the database context for the Todo application.
public class TodoContext : DbContext // Microsoft.EntityFrameworkCore.DbContext class
{
    public TodoContext(DbContextOptions<TodoContext> options)
        : base(options)
    {
    }

    public DbSet<TodoItem> TodoItems { get; set; } = null!; 
    public DbSet<CalendarEvent> CalendarEvents { get; set; } = null!;
    public DbSet<FoodEntry> FoodEntries { get; set; } = null!;
    public DbSet<User> Users { get; set; } = null!;

    // Extra rules EF Core can't work out from the classes alone.
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // HasData puts these rows in the table as part of the migration.
        modelBuilder.Entity<User>().HasData(
            new User { Id = 1, Name = "Mason", Color = "#1F5C84" },
            new User { Id = 2, Name = "Mallory", Color = "#8C2F4B" });

        // Foreign keys: the database refuses a row whose user doesn't exist.
        // Restrict means a user who still owns rows can't be deleted.
        modelBuilder.Entity<CalendarEvent>()
            .HasOne<User>().WithMany().HasForeignKey(e => e.CreatedById).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<TodoItem>()
            .HasOne<User>().WithMany().HasForeignKey(t => t.CreatedById).OnDelete(DeleteBehavior.Restrict);
        modelBuilder.Entity<FoodEntry>()
            .HasOne<User>().WithMany().HasForeignKey(f => f.UserId).OnDelete(DeleteBehavior.Restrict);
    }
}