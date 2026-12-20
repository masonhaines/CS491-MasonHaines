namespace CalendarApi.Models;

// Everything one person ate on one day, plus the totals.
// Calculated on request, never stored, like EventOccurrence.
public class DailyFoodSummary
{
    public long UserId { get; set; }
    public DateOnly Date { get; set; }
    public List<FoodEntry> Entries { get; set; } = new List<FoodEntry>();

    public decimal TotalCalories { get; set; }
    public decimal TotalCarbs { get; set; }
    public decimal TotalFat { get; set; }
    public decimal TotalProtein { get; set; }
}
