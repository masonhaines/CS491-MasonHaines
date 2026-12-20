using CalendarApi.Models;
using Microsoft.EntityFrameworkCore;

namespace CalendarApi.Services;

public class UserService
{
    private readonly TodoContext _context;

    public UserService(TodoContext context)
    {
        _context = context;
    }

    public async Task<List<User>> GetAllAsync()
    {
        return await _context.Users.OrderBy(user => user.Id).ToListAsync();
    }
}
