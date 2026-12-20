import { Component, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CalendarEventService, EventOccurrence } from '../../services/calendar-event';
import { EventForm } from '../event-form/event-form';
import { UserService } from '../../services/user';

// One square on the calendar grid.
interface CalendarDay {
  dayNumber: number | null;      // null = an empty filler square outside the month
  weekday: string;               // "Sun", shown on narrow screens
  isToday: boolean;
  events: EventOccurrence[];     // everything happening that day
}

@Component({
  imports: [DatePipe, EventForm],
  selector: 'app-month-view',
  styleUrl: './month-view.css',
  templateUrl: './month-view.html',
})
export class MonthView {
  calendarEventService: CalendarEventService;
  userService: UserService;

  year: number;
  month: number; // JavaScript counts months from 0: 0 = January, 11 = December

  monthStart = signal<Date>(new Date());     // used for the "December 2026" title
  days = signal<CalendarDay[]>([]);          // the squares the grid draws
  weekdayNames: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  repeatNames: string[] = ['Does not repeat', 'Daily', 'Weekly', 'Monthly', 'Yearly'];

  selectedEvent = signal<EventOccurrence | null>(null); // shown in the details window
  loadError = signal<string>('');
  deleteError = signal<string>('');

  constructor(calendarEventService: CalendarEventService, userService: UserService) {
    this.calendarEventService = calendarEventService;
    this.userService = userService;

    // Start on the current month.
    const today = new Date();
    this.year = today.getFullYear();
    this.month = today.getMonth();

    this.loadMonth();
  }

  showToday() {
    const today = new Date();
    this.year = today.getFullYear();
    this.month = today.getMonth();
    this.loadMonth();
  }

  previousMonth() {
    this.month--;
    if (this.month < 0) {   // went back past January
      this.month = 11;
      this.year--;
    }
    this.loadMonth();
  }

  nextMonth() {
    this.month++;
    if (this.month > 11) {  // went forward past December
      this.month = 0;
      this.year++;
    }
    this.loadMonth();
  }

  // Fetches this month's occurrences from the API, then builds the grid.
  loadMonth() {
    const monthStart = new Date(this.year, this.month, 1);
    this.monthStart.set(monthStart);
    this.loadError.set('');

    // Ask for one extra day on each side. The backend works in UTC but
    // the page shows your local time, so an event late on the 31st your
    // time can be early on the 1st in UTC. The extra days catch those.
    const from = this.toDateString(new Date(this.year, this.month, 0));      // last day of previous month
    const to = this.toDateString(new Date(this.year, this.month + 1, 2));    // 2nd of next month

    this.calendarEventService.getRange(from, to).subscribe({
      next: (occurrences) => {
        // Clicking quickly can make answers arrive out of order.
        // Ignore one for a month that is no longer showing.
        if (monthStart === this.monthStart()) {
          this.days.set(this.buildDays(occurrences));
        }
      },
      error: () => {
        if (monthStart === this.monthStart()) {
          this.days.set(this.buildDays([])); // the right month, without events
          this.loadError.set('Could not load events. Is the API running?');
        }
      },
    });
  }

  // The event's own color, or its creator's color if none was chosen.
  getColor(occurrence: EventOccurrence): string {
    return occurrence.color ?? this.userService.getUser(occurrence.createdById)?.color ?? '#4A5560';
  }

  // "dialog" is the <dialog> element from the template.
  // showModal() opens it on top of the page, and Escape closes it.
  openDetails(occurrence: EventOccurrence, dialog: HTMLDialogElement) {
    this.deleteError.set('');
    this.selectedEvent.set(occurrence);
    dialog.showModal();
  }

  deleteEvent(occurrence: EventOccurrence, dialog: HTMLDialogElement) {
    const question =
      occurrence.repeatType === 0
        ? `Delete "${occurrence.title}"?`
        : `Delete "${occurrence.title}" and all of its repeats?`;

    if (!confirm(question)) {
      return;
    }

    this.calendarEventService.deleteEvent(occurrence.eventId).subscribe({
      next: () => {
        dialog.close();
        this.loadMonth();
      },
      error: () => this.deleteError.set('Could not delete the event. Is the API running?'),
    });
  }

  // Turns the list of occurrences into calendar squares.
  buildDays(occurrences: EventOccurrence[]): CalendarDay[] {
    const days: CalendarDay[] = [];
    const today = this.toDateString(new Date());

    // Which weekday the 1st falls on (0 = Sunday). That many blank
    // squares go first, so the 1st lines up under the right weekday.
    const firstWeekday = new Date(this.year, this.month, 1).getDay();

    // Day 0 of NEXT month = the last day of THIS month.
    const daysInMonth = new Date(this.year, this.month + 1, 0).getDate();

    for (let i = 0; i < firstWeekday; i++) {
      days.push({ dayNumber: null, weekday: '', isToday: false, events: [] });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      // Keep only the occurrences that start on this day, in local time.
      const eventsToday = occurrences.filter((occurrence) => {
        const start = new Date(occurrence.start); // converts UTC text to your local time
        return start.getFullYear() === this.year &&
               start.getMonth() === this.month &&
               start.getDate() === day;
      });

      const date = new Date(this.year, this.month, day);
      days.push({
        dayNumber: day,
        weekday: this.weekdayNames[date.getDay()],
        isToday: this.toDateString(date) === today,
        events: eventsToday,
      });
    }

    // Blank squares after the last day, so the final row is a full week.
    while (days.length % 7 !== 0) {
      days.push({ dayNumber: null, weekday: '', isToday: false, events: [] });
    }

    return days;
  }

  // Formats a date as "2026-12-01", the format the API expects.
  toDateString(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');  // +1 because months start at 0
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}