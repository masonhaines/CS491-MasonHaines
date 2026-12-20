# Calendar Web App (CS491 - Mason Haines)

Personal calendar + todo app. I am learning the full stack while building it, so explain what you change and why.

## How to work with me
- Go slow. One file at a time: finish a file completely before moving to the next. Give the whole file, not fragments, unless the change is one line.
- Tell me the order of files up front when a feature spans several files.
- Explain new concepts briefly in plain terms. Don't re-teach what's listed under "Already covered".
- No intro lines before getting to the point. No emojis. No phrases announcing what you're about to do.
- Wait for me to say "done" before the next step.
- When I hit lighting issues in Unreal Engine (separate projects), remind me to check the Post Process Volume.

## Stack
- Frontend: Angular 22, standalone components, zoneless (signals required for async state), CSS, no SSR. Folder: `CalendarWebApp/calendar-client`
- Backend: ASP.NET Core Web API, .NET 10 (`net10.0`), controllers, Swashbuckle for Swagger. Folder: `CalendarWebApp/CalendarApi`
- Database: PostgreSQL 18 in Docker (container `calendar-db`, volume `calendar-pgdata`, port bound to 127.0.0.1:5432, db `calendardb`, user `postgres`). EF Core 10 with Npgsql.
- Ports: API http://localhost:5220, Angular http://localhost:4200, Swagger http://localhost:5220/swagger

## Running it
1. Docker Desktop open, then `docker start calendar-db`
2. `dotnet run` in `CalendarApi`
3. `ng serve` in `calendar-client`

## Conventions
- DI: spelled-out style, separate field + assignment in the constructor. Do NOT use TypeScript constructor-parameter shorthand (`private x: T`).
- Angular services use `@Injectable({ providedIn: 'root' })`, created by hand (not `ng generate service`, which uses the newer `@Service()` decorator).
- Package versions: always pin. EF Core / Npgsql 11.x exist but need .NET 11. Use EF Core 10.0.x (currently 10.0.16) and Npgsql.EntityFrameworkCore.PostgreSQL 10.0.x (currently 10.0.4). Pin dotnet-ef tool to 10.0.x too.
- Dates: Postgres `timestamp with time zone` requires UTC. Send ISO strings ending in `Z`. Backend uses `DateTime.SpecifyKind(..., Utc)` for query-string dates. Frontend displays local time.
- UI: rounded corners (`--radius`), green accents, mustard only for today on the calendar, clearly labeled buttons, nothing hidden or ambiguous. Shared styles and the color variables are in `src/styles.css`.
- Everything is shared between Mason and Mallory. Owners are shown, never used to hide data. Picking a user is not a login.
- Use `git add -A` from anywhere (not `git add .` from a subfolder).

## Backend: what exists
- `Models/User.cs` - Id, Name, Color (default event color). Mason = 1, Mallory = 2, added by the AddUsers migration.
- `Models/TodoItem.cs` (Id, Title, IsComplete, DueDate, Notes, CreatedById)
- `Models/TodoContext.cs` - DbContext with `TodoItems`, `CalendarEvents`, `FoodEntries` and `Users` DbSets; `OnModelCreating` has the seed users and foreign keys
- `Models/CalendarEvent.cs` - Id, Title, Start, End, Category?, RepeatType (enum None/Daily/Weekly/Monthly/Yearly), RepeatUntil?, CreatedById, Color? (null = creator's color)
- `Models/EventOccurrence.cs` - calculated, never stored: EventId, Title, Start, End, Category, RepeatType, CreatedById, Color
- `Services/RecurrenceService.cs` - `Expand(events, from, to)` turns stored rules into occurrences; repeats computed from the original Start (AddDays/AddMonths(n)). Registered in Program.cs with `AddScoped`.
- `Models/FoodEntry.cs` - Id, UserId, Name, Date (`DateOnly`, no UTC conversion), Calories?, Carbs?, Fat?, Protein? (null = not known)
- `Models/DailyFoodSummary.cs` - calculated, never stored: one person's entries and totals for one day
- `Services/TodoService.cs`, `CalendarEventService.cs`, `FoodService.cs`, `UserService.cs` - all database work; controllers only handle HTTP. Registered with `AddScoped`.
- `Controllers/TodoController.cs` - CRUD
- `Controllers/FoodController.cs` - `GET /Food/{date}` (one summary per user), POST, DELETE
- `Controllers/UsersController.cs` - `GET /Users`
- `Controllers/CalendarEventsController.cs` - CRUD plus `GET /CalendarEvents/range?from=&to=`
- Migrations: InitialCreate, AddCalendarEvents, AddFoodEntries, AddUsers (Postgres)
- CORS configured for the Angular origin

## Frontend: what exists
- `app.ts` / `app.html` - banner with photo, page buttons, user picker; `<router-outlet />` shows the page
- `app.routes.ts` - `/calendar`, `/todos`, `/food`; anything else goes to the calendar
- `services/user.ts` - `UserService`: users, currentUser (remembered in localStorage), chooseUser(id), getUser(id)
- `services/todo.ts` - `Todo` service: getTodos(), addTodo(), updateTodo(), deleteTodo()
- `services/calendar-event.ts` - `CalendarEventService`: getRange(from, to), createEvent(newEvent), deleteEvent(id)
- `services/food.ts` - `FoodService`: getDay(date), addFood(entry), deleteFood(id)
- `components/month-view` - month grid, `<dialog>` windows for adding an event and for event details/delete; becomes a list on phones
- `components/event-form` - converts local inputs to UTC ISO, checks date order, color buttons; outputs `eventAdded` and `cancelled`
- `components/todo-list` - to-do page: list with Mark done / Delete, contains `todo-form`
- `components/todo-form` - reactive form, emits `todoAdded`
- `components/calorie-tracker` - food page: one day at a time, one table and total per person
- `public/douglas-firs.jpg` - photo by Dave Powell, USDA Forest Service, public domain: https://commons.wikimedia.org/wiki/File:Pseudotsuga_glauca_forest.jpg

## In progress
Nothing. Users, event colors and the redesign are finished; pick the next item from "Later".

## Later (rough order)
- Edit an existing event from the page (the API already supports it)
- JWT login
- Hosting on Raspberry Pi 400: Ubuntu Server 26.04 on a USB SATA SSD, Docker Compose (API, Postgres, nginx serving built Angular), Tailscale for remote access. Before hosting: the API address `http://localhost:5220` is hardcoded in the four frontend services, and CORS only allows `http://localhost:4200`
- Original plan extras: Telegram bot, WebSockets, Pi kiosk display, Ollama

## Already covered (don't re-teach from scratch)
DI on both sides, migrations (add vs update), routing and HTTP attributes, model binding, Observables vs Task, subscribe() is what sends the request, zoneless signals, reactive forms, component outputs, `null!`, rules-vs-occurrences recurrence design, Docker basics (run vs start, volumes, ports).
