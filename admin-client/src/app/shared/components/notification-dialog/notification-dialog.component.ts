import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Router } from '@angular/router';
import { NotificationService, Notification } from '../../../core/services/notification.service';
import { LanguageService } from '../../../core/services/language.service';

function getAdminRoute(type: string): string | null {
  switch (type) {
    case 'USER_REGISTERED':
    case 'USER_RESTRICTED':
    case 'USER_DEACTIVATED':
    case 'CLIENT_PROFILE_UPDATED':
      return '/users';

    case 'PAYMENT_SUCCESS':
      return '/payments';

    case 'COACH_LINK_REQUEST':
    case 'COACH_ASSIGNED':
    case 'CLIENT_UNLINKED':
      return '/coaches';

    case 'WORKOUT_LOG_SUBMITTED':
    case 'NUTRITION_LOG_SUBMITTED':
    case 'ADHERENCE_SCORE_SUBMITTED':
    case 'WORKOUT_PLAN_ASSIGNED':
    case 'NUTRITION_PLAN_ASSIGNED':
    case 'PLAN_UPDATED':
    case 'PLAN_DELETED':
    case 'LOG_UPDATED_BY_CLIENT':
      return '/overview';

    default:
      return null;
  }
}

@Component({
  selector: 'app-notification-dialog',
  standalone: true,
  imports: [CommonModule, TranslocoPipe, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './notification-dialog.component.html',
  styleUrl:    './notification-dialog.component.scss',
})
export class NotificationDialogComponent {
  readonly notif    = inject(NotificationService);
  readonly lang     = inject(LanguageService);
  private  ref      = inject(MatDialogRef<NotificationDialogComponent>);
  private  router   = inject(Router);
  private  transloco = inject(TranslocoService);

  /** Expose to template so the chevron can be shown conditionally */
  routeFor = (n: Notification) => getAdminRoute(n.type);

  senderInitial(n: Notification): string {
    const name = n.senderId?.fullName ?? n.senderId?.username ?? 'S';
    return name.charAt(0).toUpperCase();
  }

  senderName(n: Notification): string {
    return n.senderId?.fullName ?? n.senderId?.username ?? 'System';
  }

  relativeTime(dateStr: string): string {
    const ms   = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(ms / 60_000);
    const hrs  = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);
    const t    = (key: string, params?: object) => this.transloco.translate(key, params);
    const locale = this.lang.lang() === 'ar' ? 'ar-EG' : 'en-US';

    if (mins < 1)  return t('time.just_now');
    if (mins < 60) return t('time.minutes_ago', { mins });
    if (hrs  < 24) return t('time.hours_ago',   { hrs });
    if (days <  7) return t('time.days_ago',     { days });
    return new Date(dateStr).toLocaleDateString(locale);
  }

  handleClick(n: Notification): void {
    if (!n.isRead) this.notif.markAsRead(n._id);
    const route = getAdminRoute(n.type);
    if (route) {
      this.ref.close();
      this.router.navigate([route]);
    }
  }

  close(): void {
    this.ref.close();
  }
}
