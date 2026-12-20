import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Todo } from './services/todo';
import { TodoForm } from './components/todo-form/todo-form';
import { DatePipe } from '@angular/common';
import { MonthView } from './components/month-view/month-view';

// this is the root component for the application
// it is the first component that is loaded when the application starts
@Component({
  imports: [RouterOutlet, TodoForm, DatePipe, MonthView],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {

  protected readonly title = signal('calendar-client');
  todos = signal<any[]>([]); // this is a property that will hold the list of todos
  private todoService: Todo; // this is a property that will hold the instance of the todoService
  // the constructor is called when the component is created, angular will inkject the todoService into the constructor when it creates an instance of the App component
  
  constructor(todoService: Todo) {
    this.todoService = todoService;
    // this.todos = this.todoService.getTodos();
    // this.todoService.getTodos().subscribe((data) => {
    //   this.todos.set(data);
    // });
    this.loadTodos(); // call the loadTodos method to fetch the list of todos from the API
  }

  // Fetches the list from the API and stores it in the signal.
  // Moved into its own method so it can run again after a todo is added.
  loadTodos() {
    this.todoService.getTodos().subscribe((data) => {
      this.todos.set(data);
    });
  }

}
