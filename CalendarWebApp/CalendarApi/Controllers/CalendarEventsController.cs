using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CalendarApi.Models;
using CalendarApi.Services; // NEW

namespace CalendarApi.Controllers;

[ApiController]
[Route("[controller]")] // address becomes /CalendarEvents
public class CalendarEventsController : ControllerBase
{
    private readonly TodoContext _context;
    private readonly RecurrenceService _recurrenceService; // NEW

    // DI hands in both the database context and the recurrence service
    public CalendarEventsController(TodoContext context, RecurrenceService recurrenceService)
    {
        _context = context;
        _recurrenceService = recurrenceService; // NEW
    }

    // GET /CalendarEvents  -> all stored events (the rules)
    [HttpGet]
    public async Task<ActionResult<List<CalendarEvent>>> GetAll()
    {
        return await _context.CalendarEvents.ToListAsync();
    }

    // NEW
    // GET /CalendarEvents/range?from=2026-12-01&to=2027-01-01
    // -> every occurrence (repeats included) inside that window
    [HttpGet("range")]
    public async Task<ActionResult<List<EventOccurrence>>> GetRange(DateTime from, DateTime to)
    {
        if (to <= from)
        {
            return BadRequest("'to' must be after 'from'.");
        }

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

        // Hand the rules to the service, which works out the actual dates.
        List<EventOccurrence> occurrences = _recurrenceService.Expand(candidates, fromUtc, toUtc);

        return occurrences;
    }

    // GET /CalendarEvents/5  -> one event by id
    [HttpGet("{id:long}")] // NEW: ":long" means "only match numbers"
    public async Task<ActionResult<CalendarEvent>> GetById(long id)
    {
        CalendarEvent? calendarEvent = await _context.CalendarEvents.FindAsync(id);

        if (calendarEvent == null)
        {
            return NotFound();
        }

        return calendarEvent;
    }

    // POST /CalendarEvents  -> create a new event
    [HttpPost]
    public async Task<ActionResult<CalendarEvent>> Create(CalendarEvent calendarEvent)
    {
        if (calendarEvent.End < calendarEvent.Start)
        {
            return BadRequest("End must be after Start.");
        }

        _context.CalendarEvents.Add(calendarEvent);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = calendarEvent.Id }, calendarEvent);
    }

    // PUT /CalendarEvents/5  -> replace an existing event
    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, CalendarEvent calendarEvent)
    {
        if (id != calendarEvent.Id)
        {
            return BadRequest("Id in the address and the body must match.");
        }

        if (calendarEvent.End < calendarEvent.Start)
        {
            return BadRequest("End must be after Start.");
        }

        bool exists = await _context.CalendarEvents.AnyAsync(e => e.Id == id);
        if (!exists)
        {
            return NotFound();
        }

        _context.CalendarEvents.Update(calendarEvent);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE /CalendarEvents/5  -> remove an event
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        CalendarEvent? calendarEvent = await _context.CalendarEvents.FindAsync(id);

        if (calendarEvent == null)
        {
            return NotFound();
        }

        _context.CalendarEvents.Remove(calendarEvent);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}