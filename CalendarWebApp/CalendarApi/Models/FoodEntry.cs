using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace CalendarApi.Models;

// One food eaten on one day.
// The numbers are nullable: null means "not known", which is different from 0.
public class FoodEntry
{
    public long Id { get; set; }

    [JsonRequired]
    public long UserId { get; set; } // the User who ate it

    [Required] // a blank name is rejected with a 400
    public string Name { get; set; } = "";

    // DateOnly is a calendar day with no time, so no UTC conversion is needed.
    // Postgres stores it as "date".
    [JsonRequired] // without this, a missing date would silently become year 0001
    public DateOnly Date { get; set; }

    [Range(0, 100000)]
    public decimal? Calories { get; set; }

    // The rest are in grams.
    [Range(0, 100000)]
    public decimal? Carbs { get; set; }

    [Range(0, 100000)]
    public decimal? Fat { get; set; }

    [Range(0, 100000)]
    public decimal? Protein { get; set; }
}
