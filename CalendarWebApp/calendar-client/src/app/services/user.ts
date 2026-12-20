import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface User {
  id: number;
  name: string;
  color: string; // default event color, like "#1F5C84"
}

// Knows who the users are and which one is using this browser.
@Injectable({ providedIn: 'root' })
export class UserService {
  private apiUrl: string;
  private http: HttpClient;
  private storageKey = 'currentUserId';

  users = signal<User[]>([]);
  loadFailed = signal<boolean>(false);
  currentUserId = signal<number | null>(null);

  // computed() is a signal worked out from other signals.
  // It updates by itself when users or currentUserId changes.
  currentUser = computed<User | null>(() => this.getUser(this.currentUserId()));

  constructor(http: HttpClient) {
    this.http = http;
    this.apiUrl = 'http://localhost:5220/Users';

    // localStorage is the browser's own small storage. It survives a refresh.
    const savedId = localStorage.getItem(this.storageKey);
    if (savedId !== null) {
      this.currentUserId.set(Number(savedId));
    }

    this.loadUsers();
  }

  loadUsers() {
    this.loadFailed.set(false);
    this.http.get<User[]>(this.apiUrl).subscribe({
      next: (users) => this.users.set(users),
      error: () => this.loadFailed.set(true),
    });
  }

  chooseUser(id: number) {
    this.currentUserId.set(id);
    localStorage.setItem(this.storageKey, String(id));
  }

  getUser(id: number | null): User | null {
    return this.users().find((user) => user.id === id) ?? null;
  }
}
