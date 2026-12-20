import { Component, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Todo, TodoItem } from '../../services/todo';
import { UserService } from '../../services/user';
import { TodoForm } from '../todo-form/todo-form';

// The to-do page: the form plus the shared list. This used to live in app.ts.
@Component({
  imports: [DatePipe, TodoForm],
  selector: 'app-todo-list',
  styleUrl: './todo-list.css',
  templateUrl: './todo-list.html',
})
export class TodoList {
  todoService: Todo;
  userService: UserService;

  todos = signal<TodoItem[] | null>(null); // null until the list has loaded
  errorMessage = signal<string>('');

  constructor(todoService: Todo, userService: UserService) {
    this.todoService = todoService;
    this.userService = userService;
    this.loadTodos();
  }

  // Fetches the list from the API and stores it in the signal.
  // Its own method so it can run again after any change.
  loadTodos() {
    this.errorMessage.set('');
    this.todoService.getTodos().subscribe({
      next: (todos) => this.todos.set(todos),
      error: () => this.errorMessage.set('Could not load the list. Is the API running?'),
    });
  }

  // Switches a todo between done and not done.
  toggleDone(todo: TodoItem) {
    // "...todo" copies every field, then isComplete is replaced.
    const updated: TodoItem = { ...todo, isComplete: !todo.isComplete };

    this.todoService.updateTodo(updated).subscribe({
      next: () => this.loadTodos(),
      error: () => this.errorMessage.set('Could not update the to-do. Is the API running?'),
    });
  }

  deleteTodo(todo: TodoItem) {
    if (!confirm(`Delete "${todo.title}"?`)) {
      return;
    }

    this.todoService.deleteTodo(todo.id).subscribe({
      next: () => this.loadTodos(),
      error: () => this.errorMessage.set('Could not delete the to-do. Is the API running?'),
    });
  }
}
