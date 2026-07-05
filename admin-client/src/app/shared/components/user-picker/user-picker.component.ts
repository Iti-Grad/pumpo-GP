import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { User } from '../../../core/models/admin.models';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';

/**
 * Search-and-select picker for a single user. The parent supplies `searchFn` so this
 * component stays agnostic to whether it's searching customers, coaches, or anything else.
 */
@Component({
  selector: 'app-user-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatProgressSpinnerModule, UserAvatarComponent],
  templateUrl: './user-picker.component.html',
  styleUrl: './user-picker.component.scss',
})
export class UserPickerComponent {
  label = input.required<string>();
  placeholder = input<string>('Search by name, email or username...');
  avatarType = input<'user' | 'coach'>('user');
  searchFn = input.required<(query: string) => Observable<User[]>>();
  selected = input<User | null>(null);

  selectionChange = output<User | null>();

  readonly query = signal('');
  readonly focused = signal(false);

  private readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(debounceTime(300), distinctUntilChanged()),
    { initialValue: '' }
  );

  readonly results = toSignal(
    toObservable(this.debouncedQuery).pipe(
      switchMap(q => q.trim().length < 2
        ? of([])
        : this.searchFn()(q).pipe(catchError(() => of([])))
      )
    ),
    { initialValue: [] as User[] }
  );

  readonly showResults = computed(() => this.focused() && this.debouncedQuery().trim().length >= 2);

  onInput(value: string) {
    this.query.set(value);
  }

  onFocus() { this.focused.set(true); }
  onBlur() { setTimeout(() => this.focused.set(false), 150); }

  pick(user: User) {
    this.selectionChange.emit(user);
    this.query.set('');
    this.focused.set(false);
  }

  clear() {
    this.selectionChange.emit(null);
    this.query.set('');
  }
}
