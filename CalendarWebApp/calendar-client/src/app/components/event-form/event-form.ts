import { Component, output, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { CalendarEventService, NewCalendarEvent } from '../../services/calendar-event';
import { UserService } from '../../services/user';

// Checks fields against each other, which a validator on one field can't do.
// Returns null when the dates are fine, or an object naming the problem.
function validateDates(form: AbstractControl): ValidationErrors | null {
  const { start, end, repeatType, repeatUntil } = form.value;

  // These inputs give text like "2026-12-22T09:00". Year comes first,
  // so comparing the text alphabetically also compares the dates.
  if (start && end && end < start) {
    return { endBeforeStart: true };
  }

  // slice(0, 10) keeps just the "2026-12-22" part of the start.
  if (repeatType !== 0 && start && repeatUntil && repeatUntil < start.slice(0, 10)) {
    return { untilBeforeStart: true };
  }

  return null;
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-event-form',
  styleUrl: './event-form.css',
  templateUrl: './event-form.html',
})
export class EventForm {
  formBuilder: FormBuilder;
  calendarEventService: CalendarEventService;
  userService: UserService;
  eventForm: FormGroup;

  // Announces "an event was just saved" so the calendar can refresh.
  eventAdded = output<void>();

  // Announces "the Cancel button was clicked".
  cancelled = output<void>();

  saving = signal<boolean>(false);      // true while waiting for the API
  errorMessage = signal<string>('');    // shown when saving fails

  // The values match the order of the C# RepeatType enum.
  repeatOptions = [
    { value: 0, label: 'Does not repeat' },
    { value: 1, label: 'Daily' },
    { value: 2, label: 'Weekly' },
    { value: 3, label: 'Monthly' },
    { value: 4, label: 'Yearly' },
  ];

  // All dark enough for white text to be readable on them. Mason's blue and
  // Mallory's berry are left out, so those two colors always mean a person.
  colorOptions = [
    { value: '#2E6B4F', label: 'Green' },
    { value: '#5E4382', label: 'Purple' },
    { value: '#A3401F', label: 'Rust' },
    { value: '#7D5E0A', label: 'Gold' },
    { value: '#4A5560', label: 'Gray' },
  ];

  constructor(
    formBuilder: FormBuilder,
    calendarEventService: CalendarEventService,
    userService: UserService,
  ) {
    this.formBuilder = formBuilder;
    this.calendarEventService = calendarEventService;
    this.userService = userService;

    this.eventForm = this.formBuilder.group(
      {
        // The pattern requires at least one character that isn't a space.
        title: ['', [Validators.required, Validators.pattern(/\S/)]],
        start: ['', Validators.required],
        end: ['', Validators.required],
        category: [''],
        repeatType: [0],
        repeatUntil: [''],
        color: [null], // null = use my color
      },
      { validators: validateDates },
    );
  }

  onSubmit() {
    // The button is disabled in these cases too. This also covers the Enter key.
    const user = this.userService.currentUser();
    if (this.eventForm.invalid || this.saving() || user === null) {
      return;
    }

    const formValue = this.eventForm.value;

    // Ignore a leftover "repeat until" if the event was switched back to not repeating.
    const hasRepeatUntil = formValue.repeatType !== 0 && formValue.repeatUntil;

    const newEvent: NewCalendarEvent = {
      title: formValue.title.trim(),
      start: this.toUtc(formValue.start),
      end: this.toUtc(formValue.end),
      category: formValue.category.trim() || null,
      repeatType: formValue.repeatType,
      // Use the end of the chosen day, so a repeat on that day still counts.
      repeatUntil: hasRepeatUntil ? this.toUtc(formValue.repeatUntil + 'T23:59:59') : null,
      createdById: user.id,
      color: formValue.color,
    };

    this.saving.set(true);
    this.errorMessage.set('');

    this.calendarEventService.createEvent(newEvent).subscribe({
      next: () => {
        this.saving.set(false);
        this.eventForm.reset({
          title: '',
          start: '',
          end: '',
          category: '',
          repeatType: 0,
          repeatUntil: '',
          color: null,
        });
        this.eventAdded.emit();
      },
      // Keep what was typed, so the user can try again.
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Could not save the event. Is the API running?');
      },
    });
  }

  chooseColor(color: string | null) {
    this.eventForm.patchValue({ color: color });
  }

  // "2026-12-22T09:00" has no time zone, so JavaScript reads it as local time.
  // toISOString() then converts it to UTC text ending in "Z", which Postgres needs.
  toUtc(localDateTime: string): string {
    return new Date(localDateTime).toISOString();
  }
}
