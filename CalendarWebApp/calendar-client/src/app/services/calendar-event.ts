import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Describes one occurrence coming back from the /range endpoint.
export interface EventOccurrence {
  eventId: number;
  title: string;
  start: string;
  end: string;
  category: string | null;
  repeatType: number;
  createdById: number;
  color: string | null;       // null = use the creator's color
}

// Describes the data needed to CREATE an event.
// Matches the C# CalendarEvent class, minus Id (the database assigns that).
export interface NewCalendarEvent {
  title: string;
  start: string;              // UTC text, e.g. "2026-12-22T17:00:00.000Z"
  end: string;
  category: string | null;
  repeatType: number;         // 0 = None, 1 = Daily, 2 = Weekly, 3 = Monthly, 4 = Yearly
  repeatUntil: string | null;
  createdById: number;
  color: string | null;
}

@Injectable({ providedIn: 'root' })
export class CalendarEventService {
  private apiUrl: string;
  private http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
    this.apiUrl = 'http://localhost:5220/CalendarEvents';
  }

  getRange(from: string, to: string): Observable<EventOccurrence[]> {
    const params: HttpParams = new HttpParams()
      .set('from', from)
      .set('to', to);

    const request: Observable<EventOccurrence[]> =
      this.http.get<EventOccurrence[]>(this.apiUrl + '/range', { params: params });

    return request;
  }

  // Sends a new event to POST /CalendarEvents.
  // Like addTodo, nothing is sent until someone subscribes.
  createEvent(newEvent: NewCalendarEvent): Observable<any> {
    const request: Observable<any> = this.http.post<any>(this.apiUrl, newEvent);
    return request;
  }

  // Deletes the stored event, which removes all of its repeats too.
  deleteEvent(id: number): Observable<void> {
    return this.http.delete<void>(this.apiUrl + '/' + id);
  }
}