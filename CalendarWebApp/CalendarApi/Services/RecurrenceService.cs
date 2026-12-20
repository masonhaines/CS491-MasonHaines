using CalendarApi.Models;

namespace CalendarApi.Services;

// Turns stored events (rules) into the individual occurrences
// that fall inside a date window, like "everything in December."
public class RecurrenceService
{
    public List<EventOccurrence> Expand(List<CalendarEvent> events, DateTime from, DateTime to)
    {
        List<EventOccurrence> results = new List<EventOccurrence>();

        foreach (CalendarEvent calendarEvent in events)
        {
            // How long each occurrence lasts, e.g. 1 hour.
            // Every repeat keeps the same length as the first one.
            TimeSpan duration = calendarEvent.End - calendarEvent.Start;

            int count = 0;                                  // which repeat we're on: 0 = the original
            DateTime occurrenceStart = calendarEvent.Start;

            // Step through the repeats until we pass the end of the window.
            while (occurrenceStart < to)
            {
                // Stop if this repeat is past the event's "repeat until" date.
                if (calendarEvent.RepeatUntil != null && occurrenceStart > calendarEvent.RepeatUntil)
                {
                    break;
                }

                DateTime occurrenceEnd = occurrenceStart + duration;

                // Only keep occurrences that touch the window.
                // Early repeats from before the window are skipped.
                if (occurrenceEnd > from || occurrenceStart >= from)
                {
                    results.Add(new EventOccurrence
                    {
                        EventId = calendarEvent.Id,
                        Title = calendarEvent.Title,
                        Start = occurrenceStart,
                        End = occurrenceEnd,
                        Category = calendarEvent.Category,
                        RepeatType = calendarEvent.RepeatType,
                        CreatedById = calendarEvent.CreatedById,
                        Color = calendarEvent.Color
                    });
                }

                // A non-repeating event only has the one occurrence.
                if (calendarEvent.RepeatType == RepeatType.None)
                {
                    break;
                }

                count++;
                occurrenceStart = GetNthStart(calendarEvent.Start, calendarEvent.RepeatType, count);
            }
        }

        // Return them in time order, earliest first.
        results.Sort((a, b) => a.Start.CompareTo(b.Start));

        return results;
    }

    // Works out the start of the Nth repeat, always counting from the
    // ORIGINAL start date rather than the previous repeat.
    private DateTime GetNthStart(DateTime firstStart, RepeatType repeatType, int n)
    {
        switch (repeatType)
        {
            case RepeatType.Daily:
                return firstStart.AddDays(n);
            case RepeatType.Weekly:
                return firstStart.AddDays(7 * n);
            case RepeatType.Monthly:
                return firstStart.AddMonths(n);
            case RepeatType.Yearly:
                return firstStart.AddYears(n);
            default:
                return firstStart;
        }
    }
}