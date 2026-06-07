import { Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [TranslocoPipe, MatTooltipModule],
  template: `
    <span [class]="cls()" [matTooltip]="tooltip()">
      {{ labelKey() | transloco }}
    </span>
  `,
  styles: [`
    span {
      display: inline-block; padding: 3px 10px; border-radius: 20px;
      font-size: 0.65rem; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;
    }
    .badge-active     { background: rgba(76,175,80,0.12);  color: #4caf50; }
    .badge-restricted { background: rgba(255,152,0,0.12);  color: #ff9800; cursor: help; }
    .badge-deleted    { background: rgba(244,67,54,0.12);  color: #f44336; }
  `]
})
export class StatusBadgeComponent {
  isDeleted         = input<boolean>(false);
  isRestricted      = input<boolean>(false);
  restrictionReason = input<string>('');

  cls      = computed(() => this.isDeleted() ? 'badge-deleted' : this.isRestricted() ? 'badge-restricted' : 'badge-active');
  labelKey = computed(() => this.isDeleted() ? 'status.deleted' : this.isRestricted() ? 'status.restricted' : 'status.active');
  tooltip  = computed(() => this.isRestricted() ? this.restrictionReason() : '');
}
