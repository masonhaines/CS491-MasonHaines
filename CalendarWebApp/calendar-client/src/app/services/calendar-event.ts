import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Describes the shape of one occurrence coming back from the API.
// This matches the C# EventOccurrence class, so TypeScript knows
// which fields exist instead of treating everything as "any".
export interface EventOccurrence {
  eventId: number;
  title: string;
  start: string;   // dates arrive as text like "2026-12-03T17:00:00Z"
  end: string;
  category: string | null;
}

@Injectable({ providedIn: 'root' })
export class CalendarEventService {
  private apiUrl: string;
  private http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
    this.apiUrl = 'http://localhost:5220/CalendarEvents';
  }

  // Asks the backend for every occurrence between two dates.
  // Example: getRange('2026-12-01', '2027-01-01')
  getRange(from: string, to: string): Observable<EventOccurrence[]> {
    // HttpParams builds the "?from=...&to=..." part of the address for you.
    const params: HttpParams = new HttpParams()
      .set('from', from)
      .set('to', to);

    const request: Observable<EventOccurrence[]> =
      this.http.get<EventOccurrence[]>(this.apiUrl + '/range', { params: params });

    return request;
  }
}