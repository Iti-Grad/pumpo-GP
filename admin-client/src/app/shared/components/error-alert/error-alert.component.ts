import { Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-error-alert',
  standalone: true,
  imports: [MatIconModule, MatButtonModule, TranslocoPipe],
  template: `
    <div class="error-alert">
      <mat-icon>warning</mat-icon>
      <span>{{ message() }}</span>
      @if (showRetry()) {
        <button mat-button (click)="retry.emit()">{{ 'common.retry' | transloco }}</button>
      }
    </div>
  `,
  styles: [`
    .error-alert {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 16px; border-radius: var(--radius-md);
      background: rgba(244,67,54,0.1); border: 1px solid rgba(244,67,54,0.3);
      color: var(--error); font-weight: 600; font-size: 0.85rem;
    }
    mat-icon { font-size: 1.25rem; width: 1.25rem; height: 1.25rem; }
    button   { margin-left: auto; color: var(--error); }
  `]
})
export class ErrorAlertComponent {
  message   = input.required<string>();
  showRetry = input<boolean>(false);
  retry     = output<void>();
}
