import { Component, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DailyFoodSummary, FoodService } from '../../services/food';
import { UserService } from '../../services/user';

@Component({
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule],
  selector: 'app-calorie-tracker',
  styleUrl: './calorie-tracker.css',
  templateUrl: './calorie-tracker.html',
})
export class CalorieTracker {
  formBuilder: FormBuilder;
  foodService: FoodService;
  userService: UserService;
  foodForm: FormGroup;

  selectedDate = signal<string>('');                  // the day being shown, "2026-12-19"
  summaries = signal<DailyFoodSummary[]>([]);         // one per user, empty until loaded
  saving = signal<boolean>(false);
  errorMessage = signal<string>('');

  constructor(formBuilder: FormBuilder, foodService: FoodService, userService: UserService) {
    this.formBuilder = formBuilder;
    this.foodService = foodService;
    this.userService = userService;

    // Only the name is required. An empty number input gives null, meaning "not known".
    const numberRules = [Validators.min(0), Validators.max(100000)];
    this.foodForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.pattern(/\S/)]],
      calories: [null, numberRules],
      carbs: [null, numberRules],
      fat: [null, numberRules],
      protein: [null, numberRules],
    });

    this.showToday();
  }

  showToday() {
    this.showDay(new Date());
  }

  // Moves by a number of days: -1 = previous, 1 = next.
  changeDay(amount: number) {
    const [year, month, day] = this.selectedDate().split('-').map(Number);
    // Date handles month and year ends: December 32 becomes January 1.
    this.showDay(new Date(year, month - 1, day + amount));
  }

  showDay(date: Date) {
    this.selectedDate.set(this.toDateString(date));
    this.summaries.set([]);
    this.loadDay();
  }

  // Gets everyone's entries and totals for the selected day from the API.
  loadDay() {
    this.errorMessage.set('');

    const date = this.selectedDate();
    this.foodService.getDay(date).subscribe({
      next: (summaries) => {
        // Clicking quickly can make answers arrive out of order.
        // Ignore one for a day that is no longer showing.
        if (date === this.selectedDate()) {
          this.summaries.set(summaries);
        }
      },
      error: () => {
        if (date === this.selectedDate()) {
          this.errorMessage.set('Could not load this day. Is the API running?');
        }
      },
    });
  }

  onSubmit() {
    const user = this.userService.currentUser();
    if (this.foodForm.invalid || this.saving() || user === null) {
      return;
    }

    const formValue = this.foodForm.value;

    this.saving.set(true);
    this.errorMessage.set('');

    this.foodService
      .addFood({
        userId: user.id,
        name: formValue.name.trim(),
        date: this.selectedDate(),
        calories: formValue.calories,
        carbs: formValue.carbs,
        fat: formValue.fat,
        protein: formValue.protein,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.foodForm.reset({ name: '' }); // the number fields go back to null
          this.loadDay();                    // the API recalculates the totals
        },
        error: () => {
          this.saving.set(false);
          this.errorMessage.set('Could not save the food. Is the API running?');
        },
      });
  }

  deleteFood(id: number) {
    this.foodService.deleteFood(id).subscribe({
      next: () => this.loadDay(),
      error: () => this.errorMessage.set('Could not delete the food. Is the API running?'),
    });
  }

  // Formats a date as "2026-12-19" using local time.
  // toISOString() would use UTC, which can be a different day in the evening.
  toDateString(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0'); // +1 because months start at 0
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
