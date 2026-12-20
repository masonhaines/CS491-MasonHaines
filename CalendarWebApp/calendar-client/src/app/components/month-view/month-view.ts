import { Component, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CalendarEventService, EventOccurrence } from '../../services/calendar-event';

// One square on the calendar grid.
interface CalendarDay {
  dayNumber: number | null;      // null = an empty filler square before the 1st
  events: EventOccurrence[];     // everything happening that day
}

@Component({
  imports: [DatePipe],
  selector: 'app-month-view',
  styleUrl: './month-view.css',
  templateUrl: './month-view.html',
})
export class MonthView {
  calendarEventService: CalendarEventService;

  year: number;
  month: number; // JavaScript counts months from 0: 0 = January, 11 = December

  monthStart = signal<Date>(new Date());     // used for the "December 2026" title
  days = signal<CalendarDay[]>([]);          // the squares the grid draws
  weekdayNames: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  constructor(calendarEventService: CalendarEventService) {
    this.calendarEventService = calendarEventService;

    // Start on the current month.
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
    this.monthStart.set(new Date(this.year, this.month, 1));

    // Ask for one extra day on each side. The backend works in UTC but
    // the page shows your local time, so an event late on the 31st your
    // time can be early on the 1st in UTC. The extra days catch those.
    const from = this.toDateString(new Date(this.year, this.month, 0));      // last day of previous month
    const to = this.toDateString(new Date(this.year, this.month + 1, 2));    // 2nd of next month

    this.calendarEventService.getRange(from, to).subscribe((occurrences) => {
      this.days.set(this.buildDays(occurrences));
    });
  }

  // Turns the list of occurrences into calendar squares.
  buildDays(occurrences: EventOccurrence[]): CalendarDay[] {
    const days: CalendarDay[] = [];

    // Which weekday the 1st falls on (0 = Sunday). That many blank
    // squares go first, so the 1st lines up under the right weekday.
    const firstWeekday = new Date(this.year, this.month, 1).getDay();

    // Day 0 of NEXT month = the last day of THIS month.
    const daysInMonth = new Date(this.year, this.month + 1, 0).getDate();

    for (let i = 0; i < firstWeekday; i++) {
      days.push({ dayNumber: null, events: [] });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      // Keep only the occurrences that start on this day, in local time.
      const eventsToday = occurrences.filter((occurrence) => {
        const start = new Date(occurrence.start); // converts UTC text to your local time
        return start.getFullYear() === this.year &&
               start.getMonth() === this.month &&
               start.getDate() === day;
      });

      days.push({ dayNumber: day, events: eventsToday });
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