using Microsoft.AspNetCore.Mvc;
using CalendarApi.Models;
using CalendarApi.Services;

namespace CalendarApi.Controllers;

[ApiController]
[Route("[controller]")] // address becomes /Food
public class FoodController : ControllerBase
{
    private readonly FoodService _foodService;

    public FoodController(FoodService foodService)
    {
        _foodService = foodService;
    }

    // GET /Food/2026-12-19  -> that day's entries and totals for each user
    [HttpGet("{date}")]
    public async Task<ActionResult<List<DailyFoodSummary>>> GetDay(DateOnly date)
    {
        return await _foodService.GetDayAsync(date);
    }

    // POST /Food  -> add a food, returns it with its new Id
    [HttpPost]
    public async Task<ActionResult<FoodEntry>> Create(FoodEntry entry)
    {
        return await _foodService.CreateAsync(entry);
    }

    // DELETE /Food/5  -> remove a food
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        bool deleted = await _foodService.DeleteAsync(id);

        if (!deleted)
        {
            return NotFound();
        }

        return NoContent();
    }
}
