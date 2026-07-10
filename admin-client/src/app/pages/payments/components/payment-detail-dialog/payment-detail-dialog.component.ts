import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslocoPipe } from '@jsverse/transloco';
import { AdminApiService } from '../../../../core/services/admin-api.service';
import { Payment } from '../../../../core/models/admin.models';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';

@Component({
  selector: 'app-payment-detail-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, CurrencyPipe, DatePipe, TranslocoPipe,
    MatDialogModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    UserAvatarComponent,
  ],
  templateUrl: './payment-detail-dialog.component.html',
  styleUrl: './payment-detail-dialog.component.scss',
})
export class PaymentDetailDialogComponent implements OnInit {
  ref  = inject(MatDialogRef<PaymentDetailDialogComponent>);
  /** Either a real id to fetch, or an already-loaded row to render as-is. */
  data = inject<{ paymentId?: string; payment?: Payment }>(MAT_DIALOG_DATA);
  private api = inject(AdminApiService);

  readonly payment = signal<Payment | null>(null);
  readonly loading = signal(true);
  readonly error   = signal<string | null>(null);

  ngOnInit(): void {
    if (this.data.payment) {
      this.payment.set(this.data.payment);
      this.loading.set(false);
      return;
    }
    this.api.getPaymentById(this.data.paymentId!).subscribe({
      next: p => { this.payment.set(p); this.loading.set(false); },
      error: () => { this.error.set('Failed to load payment details'); this.loading.set(false); },
    });
  }

  subscriptionLabel(p: Payment): string {
    const sub = p.subscriptionId;
    if (!sub) return '';
    return typeof sub === 'string' ? sub : (sub.title || sub._id);
  }
}
