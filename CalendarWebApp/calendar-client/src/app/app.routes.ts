import { Routes } from '@angular/router';
import { MonthView } from './components/month-view/month-view';
import { TodoList } from './components/todo-list/todo-list';
import { CalorieTracker } from './components/calorie-tracker/calorie-tracker';

// Each address shows one component where <router-outlet /> is in app.html.
export const routes: Routes = [
  { path: 'calendar', component: MonthView },
  { path: 'todos', component: TodoList },
  { path: 'food', component: CalorieTracker },
  { path: '**', redirectTo: 'calendar' }, // anything else goes to the calendar
];
