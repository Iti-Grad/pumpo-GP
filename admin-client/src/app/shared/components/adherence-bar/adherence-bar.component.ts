import { Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-adherence-bar',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="adherence-cell">
      <span class="pct" [style.color]="color()">{{ value() | number:'1.0-1' }}%</span>
      <div class="bar">
        <div class="fill" [style.width.%]="value()" [style.background]="color()"></div>
      </div>
    </div>
  `,
  styles: [`
    .adherence-cell { display: flex; flex-direction: column; gap: 4px; }
    .pct { font-size: 0.8rem; font-weight: 700; }
    .bar {
      height: 3px; width: 80px; border-radius: 2px; overflow: hidden;
      background: rgba(255,255,255,0.08);
      [data-theme="light"] & { background: rgba(0,0,0,0.08); }
    }
    .fill { height: 100%; border-radius: 2px; transition: width 0.4s ease; }
  `]
})
export class AdherenceBarComponent {
  value = input.required<number>();
  color = computed(() => {
    const v = this.value();
    if (v >= 75) return '#4caf50';
    if (v >= 50) return '#ff9800';
    return '#f44336';
  });
}
