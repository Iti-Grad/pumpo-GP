import { Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-search-box',
  standalone: true,
  imports: [MatIconModule, TranslocoPipe],
  template: `
    <div class="search-box">
      <mat-icon class="search-icon">search</mat-icon>
      <input
        class="search-input"
        type="text"
        [placeholder]="placeholderKey() | transloco"
        [value]="value()"
        (input)="valueChange.emit($any($event.target).value)"
      />
    </div>
  `,
  styles: [`
    .search-box {
      display: flex; align-items: center; gap: 10px;
      background: var(--bg-paper); border: 1px solid var(--divider);
      border-radius: var(--radius-md); padding: 0 16px; height: 48px;
      transition: border-color 0.2s;
      &:focus-within { border-color: rgba(var(--accent-rgb), 0.4); }
    }
    .search-icon  { color: var(--text-disabled); font-size: 1.1rem; }
    .search-input {
      flex: 1; background: none; border: none; outline: none;
      color: var(--text-primary); font-family: var(--font-primary);
      font-size: 0.85rem; font-weight: 600; letter-spacing: 0.3px;
      &::placeholder { color: var(--text-disabled); }
    }
  `]
})
export class SearchBoxComponent {
  value          = input<string>('');
  placeholderKey = input<string>('common.search');
  valueChange    = output<string>();
}
