using CalendarApi.Models;
using Microsoft.EntityFrameworkCore;

namespace CalendarApi.Services;

// All database work for todos lives here. The controller only deals with
// HTTP: reading the request and choosing the status code.
public class TodoService
{
    private readonly TodoContext _context;

    public TodoService(TodoContext context)
    {
        _context = context;
    }

    public async Task<List<TodoItem>> GetAllAsync()
    {
        // Unfinished todos first, then oldest first. Without an order,
        // Postgres can return rows in a different order after an update.
        return await _context.TodoItems
            .OrderBy(item => item.IsComplete)
            .ThenBy(item => item.Id)
            .ToListAsync();
    }

    public async Task<TodoItem> CreateAsync(TodoItem item)
    {
        _context.TodoItems.Add(item);       // like the staging lane
        await _context.SaveChangesAsync();  // executes the SQL INSERT
        return item;                        // now has the Id the database assigned
    }

    // Returns null when no todo has this id.
    public async Task<TodoItem?> UpdateAsync(long id, TodoItem updatedItem)
    {
        TodoItem? existingItem = await _context.TodoItems.FindAsync(id);
        if (existingItem == null)
        {
            return null;
        }

        existingItem.Title = updatedItem.Title;
        existingItem.IsComplete = updatedItem.IsComplete;
        existingItem.DueDate = updatedItem.DueDate;
        existingItem.Notes = updatedItem.Notes;

        await _context.SaveChangesAsync();  // executes the SQL UPDATE
        return existingItem;
    }

    // Returns false when no todo has this id.
    public async Task<bool> DeleteAsync(long id)
    {
        TodoItem? existingItem = await _context.TodoItems.FindAsync(id);
        if (existingItem == null)
        {
            return false;
        }

        _context.TodoItems.Remove(existingItem);
        await _context.SaveChangesAsync();  // executes the SQL DELETE
        return true;
    }
}
