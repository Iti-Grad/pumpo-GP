import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <div class="page-header">
      <h1 class="page-title">{{ titleKey() | transloco }}</h1>
      @if (subtitleKey()) {
        <p class="page-subtitle">{{ subtitleKey() | transloco }}</p>
      }
    </div>
  `,
  styles: [`
    .page-header   { display: flex; flex-direction: column; gap: 4px; }
    .page-title    { font-size: 1.5rem; font-weight: 800; margin: 0; color: var(--text-primary); letter-spacing: 1px; }
    .page-subtitle { margin: 0; color: var(--text-secondary); font-size: 0.85rem; }
  `]
})
export class PageHeaderComponent {
  titleKey    = input.required<string>();
  subtitleKey = input<string>('');
}
