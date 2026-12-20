namespace CalendarApi.Models;

// the ways an event can repear 
// Entity Framework EF Core stores these in teh data base as numbers : None  = 0, Daily = 1, Weekly = 2, etc

public enum RepeatType
{
    
    None, 
    Daily, 
    Weekly, 
    Monthly, 
    Yearly

}

public class CalendarEvent
{
    public long Id { get; set; } // primary key for the event
    public string Title { get; set; } = ""; // title of the event

    public DateTime Start { get; set; } // when the first occurence begins 
    public DateTime End { get; set; } // when the first occurence ends
    //
    public string? Category { get; set; } // like "work" "school", optional
    //
    public RepeatType RepeatType { get; set; } = RepeatType.None;
    public DateTime? RepeatUntil { get; set; } // null = repeats forever (if it repeats at all)
}