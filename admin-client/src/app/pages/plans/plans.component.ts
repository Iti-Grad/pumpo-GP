import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { PageEvent, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule, DatePipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { AdminApiService } from '../../core/services/admin-api.service';
import { Plan, PaginatedResult } from '../../core/models/admin.models';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';

interface PlansVm {
  data:    PaginatedResult<Plan> | null;
  loading: boolean;
  error:   string | null;
}

@Component({
  selector: 'app-plans',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, DatePipe, TranslocoPipe,
    MatTableModule, MatPaginatorModule, MatProgressSpinnerModule,
    MatIconModule, MatButtonModule,
    PageHeaderComponent, ErrorAlertComponent
  ],
  templateUrl: './plans.component.html',
  styleUrl:    './plans.component.scss'
})
export class PlansComponent {
  private api = inject(AdminApiService);

  readonly params  = signal({ page: 1, limit: 10 });
  private readonly refresh = signal(0);

  private readonly query = computed(() => ({ ...this.params(), _r: this.refresh() }));

  readonly vm = toSignal<PlansVm>(
    toObservable(this.query).pipe(
      switchMap(({ _r, ...p }) =>
        this.api.getPlans({ page: p.page, limit: p.limit }).pipe(
          map(data  => ({ data, loading: false, error: null } satisfies PlansVm)),
          startWith(  { data: null, loading: true,  error: null } satisfies PlansVm),
          catchError(() => of({ data: null, loading: false, error: 'Failed to load macro plans' } satisfies PlansVm))
        )
      )
    )
  );

  readonly plans      = computed(() => this.vm()?.data?.docs             ?? []);
  readonly totalItems = computed(() => this.vm()?.data?.totalDocs        ?? 0);

  readonly cols = ['title', 'client', 'coach', 'goal', 'status', 'dates', 'actions'];

  onPage(e: PageEvent) {
    this.params.update(p => ({ ...p, page: e.pageIndex + 1, limit: e.pageSize }));
  }

  deletePlan(id: string) {
    if (!window.confirm('Are you sure you want to delete this Macro Plan?')) return;
    this.api.deletePlan(id).subscribe({
      next: () => {
        this.refresh.update(n => n + 1);
      },
      error: () => {
        alert('Failed to delete plan');
      }
    });
  }
}
