import { Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { UserRole } from '../../../core/models/admin.models';

@Component({
  selector: 'app-role-badge',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <span class="role-badge" [class]="'role-' + role().toLowerCase()">
      {{ roleKey() | transloco }}
    </span>
  `,
  styles: [`
    .role-badge {
      display: inline-block; padding: 3px 10px; border-radius: 20px;
      font-size: 0.65rem; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;
    }
    .role-customer { background: rgba(var(--accent-rgb), 0.12); color: var(--accent); }
    .role-coach    { background: rgba(33,150,243,0.15);          color: #2196f3; }
    .role-admin    { background: rgba(156,39,176,0.15);          color: #9c27b0; }
  `]
})
export class RoleBadgeComponent {
  role    = input.required<UserRole>();
  roleKey = computed(() => `role.${this.role().toLowerCase()}`);
}
