using Microsoft.AspNetCore.Mvc;
using CalendarApi.Models;
using CalendarApi.Services;

namespace CalendarApi.Controllers;

[ApiController]
[Route("[controller]")] // address becomes /Users
public class UsersController : ControllerBase
{
    private readonly UserService _userService;

    public UsersController(UserService userService)
    {
        _userService = userService;
    }

    // GET /Users  -> everyone who uses the app
    [HttpGet]
    public async Task<ActionResult<List<User>>> GetAll()
    {
        return await _userService.GetAllAsync();
    }
}
