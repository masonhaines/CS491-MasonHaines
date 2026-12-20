import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// The data needed to create a food entry. null means "not known".
export interface NewFoodEntry {
  userId: number;           // who ate it
  name: string;
  date: string;             // a plain day like "2026-12-19", no time or UTC involved
  calories: number | null;
  carbs: number | null;     // grams, same for fat and protein
  fat: number | null;
  protein: number | null;
}

// A saved entry is the same thing plus the Id from the database.
export interface FoodEntry extends NewFoodEntry {
  id: number;
}

// One person's entries and totals for one day, matching the C# DailyFoodSummary class.
export interface DailyFoodSummary {
  userId: number;
  date: string;
  entries: FoodEntry[];
  totalCalories: number;
  totalCarbs: number;
  totalFat: number;
  totalProtein: number;
}

@Injectable({ providedIn: 'root' })
export class FoodService {
  private apiUrl: string;
  private http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
    this.apiUrl = 'http://localhost:5220/Food';
  }

  // One summary per user.
  getDay(date: string): Observable<DailyFoodSummary[]> {
    return this.http.get<DailyFoodSummary[]>(this.apiUrl + '/' + date);
  }

  addFood(entry: NewFoodEntry): Observable<FoodEntry> {
    return this.http.post<FoodEntry>(this.apiUrl, entry);
  }

  deleteFood(id: number): Observable<void> {
    return this.http.delete<void>(this.apiUrl + '/' + id);
  }
}
