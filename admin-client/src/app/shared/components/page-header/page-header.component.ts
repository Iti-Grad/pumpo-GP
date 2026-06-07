import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <div class="page-header">
      <h1 class="page-title">{{ title() }}</h1>
      @if (subtitle()) {
        <p class="page-subtitle">{{ subtitle() }}</p>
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
  title    = input.required<string>();
  subtitle = input<string>('');
}
