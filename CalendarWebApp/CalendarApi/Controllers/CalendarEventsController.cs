using Microsoft.AspNetCore.Mvc;
using CalendarApi.Models;
using CalendarApi.Services;

namespace CalendarApi.Controllers;

[ApiController]
[Route("[controller]")] // address becomes /CalendarEvents
public class CalendarEventsController : ControllerBase
{
    private readonly CalendarEventService _calendarEventService;

    public CalendarEventsController(CalendarEventService calendarEventService)
    {
        _calendarEventService = calendarEventService;
    }

    // GET /CalendarEvents  -> all stored events (the rules)
    [HttpGet]
    public async Task<ActionResult<List<CalendarEvent>>> GetAll()
    {
        return await _calendarEventService.GetAllAsync();
    }

    // GET /CalendarEvents/range?from=2026-12-01&to=2027-01-01
    // -> every occurrence (repeats included) inside that window
    [HttpGet("range")]
    public async Task<ActionResult<List<EventOccurrence>>> GetRange(DateTime from, DateTime to)
    {
        if (to <= from)
        {
            return BadRequest("'to' must be after 'from'.");
        }

        return await _calendarEventService.GetRangeAsync(from, to);
    }

    // GET /CalendarEvents/5  -> one event by id
    [HttpGet("{id:long}")] // ":long" means "only match numbers"
    public async Task<ActionResult<CalendarEvent>> GetById(long id)
    {
        CalendarEvent? calendarEvent = await _calendarEventService.GetByIdAsync(id);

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

        CalendarEvent created = await _calendarEventService.CreateAsync(calendarEvent);

        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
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

        bool updated = await _calendarEventService.UpdateAsync(calendarEvent);

        if (!updated)
        {
            return NotFound();
        }

        return NoContent();
    }

    // DELETE /CalendarEvents/5  -> remove an event
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        bool deleted = await _calendarEventService.DeleteAsync(id);

        if (!deleted)
        {
            return NotFound();
        }

        return NoContent();
    }
}
