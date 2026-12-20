import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Describes one todo, matching the C# TodoItem class.
export interface TodoItem {
  id: number;
  title: string | null;
  isComplete: boolean;
  dueDate: string | null;
  notes: string | null;
  createdById: number;
}

@Injectable({ providedIn: 'root' })
export class Todo {
    // getTodos(): string [] {
    //     return ['Learn angular', 'Learn DI', 'Learn testing'];
    // }


    // same as below implementation 
//   // Base URL of the API endpoint this service talks to.
//   private apiUrl = 'http://localhost:5220/todo';

//   // HttpClient is injected here the same way Todo itself gets injected into
//   // App — a class asking for a dependency, the DI container supplying it.
//   constructor(private http: HttpClient) {}

//   // http.get() doesn't return the data directly — it returns an Observable,
//   // a "value that will arrive later" wrapper, since the network call is async.
//   // Whoever calls this method has to .subscribe() to actually get the result.
//   getTodos(): Observable<any[]> {
//     return this.http.get<any[]>(this.apiUrl);
//   }

  private apiUrl: string;   // where the API lives
  private http: HttpClient; // the injected HTTP client, stored for use in methods below

  constructor(http: HttpClient) {
    // Angular's DI container supplies http automatically (registered via
    // provideHttpClient() in app.config.ts). We just store it here.
    this.http = http;
    this.apiUrl = 'http://localhost:5220/todo';
  }

  getTodos(): Observable<TodoItem[]> {
    // http.get() fires the request but returns an Observable,
    // not the data itself — the response hasn't arrived yet when this line runs.
    const request: Observable<TodoItem[]> = this.http.get<TodoItem[]>(this.apiUrl);

    // Hand the Observable back to whoever called getTodos(). They'll need to
    // .subscribe() to it to actually receive the data once the request completes.
    return request;
  }

  addTodo(todo: any): Observable<any> {
    // http.post() sends data TO the API, where get() asks for data FROM it.
    // First argument: where to send it. Second: the data, which Angular
    // converts to JSON automatically. The API replies with the saved todo,
    // now including the Id the database assigned.
    const request: Observable<any> = this.http.post<any>(this.apiUrl, todo);

    return request;
  }

  // http.put() replaces the saved todo with the version sent here.
  updateTodo(todo: TodoItem): Observable<TodoItem> {
    return this.http.put<TodoItem>(this.apiUrl + '/' + todo.id, todo);
  }

  deleteTodo(id: number): Observable<void> {
    return this.http.delete<void>(this.apiUrl + '/' + id);
  }

}