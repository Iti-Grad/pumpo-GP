import { Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { RiskLevel } from '../../../core/models/admin.models';

@Component({
  selector: 'app-risk-badge',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <span class="risk-badge" [class]="'risk-' + risk()">
      {{ 'analytics.risk.' + risk() | transloco }}
    </span>
  `,
  styles: [`
    .risk-badge {
      display: inline-block; padding: 3px 10px; border-radius: 20px;
      font-size: 0.65rem; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;
    }
    .risk-low    { background: rgba(76,175,80,0.12);  color: #4caf50; }
    .risk-medium { background: rgba(255,152,0,0.12);  color: #ff9800; }
    .risk-high   { background: rgba(244,67,54,0.12);  color: #f44336; }
  `]
})
export class RiskBadgeComponent {
  risk = input.required<RiskLevel>();
}
