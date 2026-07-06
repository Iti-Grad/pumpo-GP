import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { map, Observable } from 'rxjs';
import { TranslocoPipe } from '@jsverse/transloco';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { ToastService } from '../../core/services/toast.service';
import { User, SubscriptionPackage } from '../../core/models/admin.models';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { UserPickerComponent } from '../../shared/components/user-picker/user-picker.component';

type SubscriptionTab = 'assign' | 'transfer' | 'cancel';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, CurrencyPipe, TranslocoPipe, PageHeaderComponent, UserPickerComponent],
  templateUrl: './subscriptions.component.html',
  styleUrl: './subscriptions.component.scss',
})
export class SubscriptionsComponent {
  private api      = inject(AdminApiService);
  private toast    = inject(ToastService);
  private confirm  = inject(ConfirmDialogService);

  readonly tabs: Array<{ key: SubscriptionTab; labelKey: string }> = [
    { key: 'assign',   labelKey: 'subscriptions.assign.title'   },
    { key: 'transfer', labelKey: 'subscriptions.transfer.title' },
    { key: 'cancel',   labelKey: 'subscriptions.cancel.title'   },
  ];
  readonly activeTab = signal<SubscriptionTab>('assign');

  readonly searchCustomers = (q: string): Observable<User[]> =>
    this.api.getUsers({ role: 'Customer', search: q, limit: 8 }).pipe(map(r => r.docs));

  readonly searchCoaches = (q: string): Observable<User[]> =>
    this.api.getCoaches({ search: q, limit: 8 }).pipe(map(r => r.docs));

  // ── Assign ────────────────────────────────────────────────────────────────────
  readonly assignCustomer = signal<User | null>(null);
  readonly assignCoach    = signal<User | null>(null);
  readonly assignPackages = signal<SubscriptionPackage[]>([]);
  readonly assignPackageId = signal<string>('');
  readonly assignDurationDays = signal<number | null>(30);
  readonly assignSubmitting = signal(false);

  readonly assignCanSubmit = computed(() => !!this.assignCustomer() && !!this.assignCoach() && !this.assignSubmitting());

  onAssignCoachChange(coach: User | null) {
    this.assignCoach.set(coach);
    this.assignPackageId.set('');
    this.assignPackages.set([]);
    if (coach) {
      this.api.getCoachPackages(coach._id).subscribe({
        next: pkgs => this.assignPackages.set(pkgs),
        error: () => this.assignPackages.set([]),
      });
    }
  }

  submitAssign() {
    const customer = this.assignCustomer();
    const coach = this.assignCoach();
    if (!customer || !coach) return;

    this.assignSubmitting.set(true);
    this.api.assignSubscription({
      customerId: customer._id,
      coachId: coach._id,
      packageId: this.assignPackageId() || undefined,
      durationDays: this.assignPackageId() ? undefined : (this.assignDurationDays() ?? undefined),
    }).subscribe({
      next: () => {
        this.toast.success(`${customer.fullName} assigned to ${coach.fullName}`);
        this.assignSubmitting.set(false);
        this.assignCustomer.set(null);
        this.assignCoach.set(null);
        this.assignPackageId.set('');
        this.assignPackages.set([]);
      },
      error: (err) => {
        this.toast.error(err.error?.message ?? 'Failed to assign subscription');
        this.assignSubmitting.set(false);
      },
    });
  }

  // ── Transfer ──────────────────────────────────────────────────────────────────
  readonly transferCustomer = signal<User | null>(null);
  readonly transferCoach    = signal<User | null>(null);
  readonly transferSubmitting = signal(false);

  readonly transferCanSubmit = computed(() => !!this.transferCustomer() && !!this.transferCoach() && !this.transferSubmitting());

  submitTransfer() {
    const customer = this.transferCustomer();
    const coach = this.transferCoach();
    if (!customer || !coach) return;

    this.transferSubmitting.set(true);
    this.api.transferSubscription(customer._id, coach._id).subscribe({
      next: () => {
        this.toast.success(`${customer.fullName} transferred to ${coach.fullName}`);
        this.transferSubmitting.set(false);
        this.transferCustomer.set(null);
        this.transferCoach.set(null);
      },
      error: (err) => {
        this.toast.error(err.error?.message ?? 'Failed to transfer subscription');
        this.transferSubmitting.set(false);
      },
    });
  }

  // ── Cancel ────────────────────────────────────────────────────────────────────
  readonly cancelCustomer = signal<User | null>(null);
  readonly cancelSubmitting = signal(false);

  readonly cancelCanSubmit = computed(() => !!this.cancelCustomer() && !this.cancelSubmitting());

  submitCancel() {
    const customer = this.cancelCustomer();
    if (!customer) return;

    this.confirm.open({
      title: 'CANCEL SUBSCRIPTION?',
      message: `This immediately ends ${customer.fullName}'s active subscription and unlinks their coach.`,
      confirmText: 'Cancel subscription',
      type: 'danger',
      icon: 'cancel',
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.cancelSubmitting.set(true);
      this.api.cancelSubscription(customer._id).subscribe({
        next: () => {
          this.toast.success(`${customer.fullName}'s subscription cancelled`);
          this.cancelSubmitting.set(false);
          this.cancelCustomer.set(null);
        },
        error: (err) => {
          this.toast.error(err.error?.message ?? 'Failed to cancel subscription');
          this.cancelSubmitting.set(false);
        },
      });
    });
  }
}
