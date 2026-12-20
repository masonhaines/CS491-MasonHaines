namespace CalendarApi.Models;

// One appearance of an event on the calendar.
// A weekly event stored once in the database becomes many of these,
// one per week. These are never saved to the database; they're
// calculated on the fly and sent to the frontend.
public class EventOccurrence
{
    public long EventId { get; set; }      // which stored event this came from
    public string Title { get; set; } = "";
    public DateTime Start { get; set; }    // this occurrence's start
    public DateTime End { get; set; }      // this occurrence's end
    public string? Category { get; set; }
    public RepeatType RepeatType { get; set; } // so the page can say "repeats weekly"
    public long CreatedById { get; set; }
    public string? Color { get; set; } // null = use the creator's color
}
