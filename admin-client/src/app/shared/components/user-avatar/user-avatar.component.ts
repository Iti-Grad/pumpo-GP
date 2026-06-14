import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-user-avatar',
  standalone: true,
  template: `<div [class]="cls()">{{ initials() }}</div>`,
  styles: [`
    div {
      width: 34px; height: 34px; min-width: 34px; border-radius: 50%;
      font-size: 0.7rem; font-weight: 800; letter-spacing: 0.5px;
      display: flex; align-items: center; justify-content: center;
      font-family: var(--font-primary) !important;
    }
    .type-user  {
      background: rgba(var(--accent-rgb), 0.12);
      border: 1.5px solid rgba(var(--accent-rgb), 0.3);
      color: var(--accent);
    }
    .type-coach {
      background: rgba(33,150,243,0.12);
      border: 1.5px solid rgba(33,150,243,0.3);
      color: #2196f3;
    }
  `]
})
export class UserAvatarComponent {
  name = input.required<string>();
  type = input<'user' | 'coach'>('user');

  initials = computed(() =>
    this.name().split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  );
  cls = computed(() => `type-${this.type()}`);
}
