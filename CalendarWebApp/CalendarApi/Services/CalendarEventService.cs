using CalendarApi.Models;
using Microsoft.EntityFrameworkCore;

namespace CalendarApi.Services;

// All database work for calendar events lives here. The controller only
// deals with HTTP: checking the request and choosing the status code.
public class CalendarEventService
{
    private readonly TodoContext _context;
    private readonly RecurrenceService _recurrenceService;

    // A service can ask DI for another service, the same way a controller does.
    public CalendarEventService(TodoContext context, RecurrenceService recurrenceService)
    {
        _context = context;
        _recurrenceService = recurrenceService;
    }

    // All stored events (the rules).
    public async Task<List<CalendarEvent>> GetAllAsync()
    {
        return await _context.CalendarEvents.ToListAsync();
    }

    // Every occurrence (repeats included) inside a window.
    public async Task<List<EventOccurrence>> GetRangeAsync(DateTime from, DateTime to)
    {
        // Dates from the address bar have no time zone attached.
        // Mark them as UTC so Postgres accepts them.
        DateTime fromUtc = DateTime.SpecifyKind(from, DateTimeKind.Utc);
        DateTime toUtc = DateTime.SpecifyKind(to, DateTimeKind.Utc);

        // Only load events that could possibly appear in the window:
        // - it must start before the window ends, AND
        // - a one-time event must end inside or after the window starts, OR
        // - a repeating event must still be repeating when the window starts
        List<CalendarEvent> candidates = await _context.CalendarEvents
            .Where(e => e.Start < toUtc &&
                (
                    (e.RepeatType == RepeatType.None && e.End >= fromUtc) ||
                    (e.RepeatType != RepeatType.None && (e.RepeatUntil == null || e.RepeatUntil >= fromUtc))
                ))
            .ToListAsync();

        // Hand the rules to the recurrence service, which works out the actual dates.
        return _recurrenceService.Expand(candidates, fromUtc, toUtc);
    }

    // Returns null when no event has this id.
    public async Task<CalendarEvent?> GetByIdAsync(long id)
    {
        return await _context.CalendarEvents.FindAsync(id);
    }

    public async Task<CalendarEvent> CreateAsync(CalendarEvent calendarEvent)
    {
        _context.CalendarEvents.Add(calendarEvent);
        await _context.SaveChangesAsync();
        return calendarEvent;
    }

    // Returns false when the event doesn't exist.
    public async Task<bool> UpdateAsync(CalendarEvent calendarEvent)
    {
        bool exists = await _context.CalendarEvents.AnyAsync(e => e.Id == calendarEvent.Id);
        if (!exists)
        {
            return false;
        }

        _context.CalendarEvents.Update(calendarEvent);
        await _context.SaveChangesAsync();
        return true;
    }

    // Returns false when the event doesn't exist.
    public async Task<bool> DeleteAsync(long id)
    {
        CalendarEvent? calendarEvent = await _context.CalendarEvents.FindAsync(id);
        if (calendarEvent == null)
        {
            return false;
        }

        _context.CalendarEvents.Remove(calendarEvent);
        await _context.SaveChangesAsync();
        return true;
    }
}
