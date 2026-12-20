import { Component, output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Todo } from '../../services/todo';
import { UserService } from '../../services/user';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-todo-form',
  styleUrl: './todo-form.css',
  templateUrl: './todo-form.html',
})
export class TodoForm {
  formBuilder: FormBuilder;
  todoService: Todo;
  userService: UserService;
  todoForm: FormGroup;

  saving = signal<boolean>(false);
  errorMessage = signal<string>('');

  // An "output" lets this component announce something to whatever
  // page contains it. Here it announces "a todo was just added."
  todoAdded = output<void>();

  constructor(formBuilder: FormBuilder, todoService: Todo, userService: UserService) {
    this.formBuilder = formBuilder;
    this.todoService = todoService;
    this.userService = userService;

    this.todoForm = this.formBuilder.group({
      title: ['', [Validators.required, Validators.pattern(/\S/)]],
      notes: [''],
      dueDate: [''],
    });
  }

  onSubmit() {
    const user = this.userService.currentUser();
    if (this.todoForm.invalid || this.saving() || user === null) {
      return;
    }

    const formValue = this.todoForm.value;

    // Build the object the API expects. The date input gives "2026-12-20";
    // Postgres needs a UTC timestamp, so convert it. An empty date becomes null.
    const newTodo = {
      title: formValue.title,
      notes: formValue.notes,
      isComplete: false,
      dueDate: formValue.dueDate ? new Date(formValue.dueDate).toISOString() : null,
      createdById: user.id,
    };

    this.saving.set(true);
    this.errorMessage.set('');

    // subscribe() is what actually sends the request.
    // The code inside runs once the API replies with success.
    this.todoService.addTodo(newTodo).subscribe({
      next: () => {
        this.saving.set(false);
        this.todoForm.reset({ title: '', notes: '', dueDate: '' });
        this.todoAdded.emit();
      },
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Could not save the to-do. Is the API running?');
      },
    });
  }
}


// Todo is injected next to FormBuilder. It's the same service your main page uses, and Angular hands both components the same instance.
// onSubmit builds the todo, sends it, and clears the form after the API confirms it was saved.
// The date conversion handles the Postgres time zone requirement from earlier, so you won't hit the Kind=Unspecified error.
// todoAdded is new. After saving, the form "emits" this signal. In the last step, the main page will listen for it and reload the list.