namespace CalendarApi.Models;

// A person who uses the app. There are no passwords: the page just asks who you are.
public class User
{
    public long Id { get; set; }
    public string Name { get; set; } = "";
    public string Color { get; set; } = ""; // their default event color, like "#1F5C84"
}
