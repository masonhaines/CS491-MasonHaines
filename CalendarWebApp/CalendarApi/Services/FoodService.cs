using CalendarApi.Models;
using Microsoft.EntityFrameworkCore;

namespace CalendarApi.Services;

// Stores food entries and adds up each day's totals.
public class FoodService
{
    private readonly TodoContext _context;

    public FoodService(TodoContext context)
    {
        _context = context;
    }

    // One summary per user, including users who logged nothing that day.
    public async Task<List<DailyFoodSummary>> GetDayAsync(DateOnly date)
    {
        List<User> users = await _context.Users.OrderBy(user => user.Id).ToListAsync();

        List<FoodEntry> allEntries = await _context.FoodEntries
            .Where(entry => entry.Date == date)
            .OrderBy(entry => entry.Id) // the order they were added
            .ToListAsync();

        List<DailyFoodSummary> summaries = new List<DailyFoodSummary>();

        foreach (User user in users)
        {
            List<FoodEntry> entries = allEntries.Where(entry => entry.UserId == user.Id).ToList();

            summaries.Add(new DailyFoodSummary
            {
                UserId = user.Id,
                Date = date,
                Entries = entries,
                // "?? 0" means "use 0 if this is null", so unknown values add nothing.
                TotalCalories = entries.Sum(entry => entry.Calories ?? 0),
                TotalCarbs = entries.Sum(entry => entry.Carbs ?? 0),
                TotalFat = entries.Sum(entry => entry.Fat ?? 0),
                TotalProtein = entries.Sum(entry => entry.Protein ?? 0)
            });
        }

        return summaries;
    }

    public async Task<FoodEntry> CreateAsync(FoodEntry entry)
    {
        _context.FoodEntries.Add(entry);
        await _context.SaveChangesAsync();
        return entry;
    }

    // Returns false when no entry has this id.
    public async Task<bool> DeleteAsync(long id)
    {
        FoodEntry? entry = await _context.FoodEntries.FindAsync(id);
        if (entry == null)
        {
            return false;
        }

        _context.FoodEntries.Remove(entry);
        await _context.SaveChangesAsync();
        return true;
    }
}
