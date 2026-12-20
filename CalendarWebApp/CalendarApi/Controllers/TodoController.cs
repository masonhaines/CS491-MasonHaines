using Microsoft.AspNetCore.Mvc;
using CalendarApi.Models;
using CalendarApi.Services;

namespace CalendarApi.Controllers;

[ApiController]
[Route("[controller]")] // address becomes /Todo
public class TodoController : ControllerBase
{
    private readonly TodoService _todoService;

    // DI hands in the service. The controller no longer touches the database itself.
    public TodoController(TodoService todoService)
    {
        _todoService = todoService;
    }

    // GET /Todo  -> all todos
    [HttpGet]
    public async Task<ActionResult<List<TodoItem>>> GetTodoItems()
    {
        return await _todoService.GetAllAsync();
    }

    // POST /Todo  -> create a todo, returns it with its new Id
    [HttpPost]
    public async Task<ActionResult<TodoItem>> CreateTodoItem(TodoItem item)
    {
        return await _todoService.CreateAsync(item);
    }

    // PUT /Todo/5  -> replace a todo's values
    [HttpPut("{id}")]
    public async Task<ActionResult<TodoItem>> UpdateTodoItem(long id, TodoItem updatedItem)
    {
        TodoItem? result = await _todoService.UpdateAsync(id, updatedItem);

        if (result == null)
        {
            return NotFound(); // 404
        }

        return result;
    }

    // DELETE /Todo/5  -> remove a todo
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteTodoItem(long id)
    {
        bool deleted = await _todoService.DeleteAsync(id);

        if (!deleted)
        {
            return NotFound(); // 404
        }

        return NoContent(); // 204
    }
}
