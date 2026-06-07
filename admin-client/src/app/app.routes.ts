import { Routes } from '@angular/router';
import { AdminShellComponent } from './layout/admin-shell/admin-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AdminShellComponent,
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      {
        path: 'overview',
        loadComponent: () =>
          import('./pages/overview/overview.component').then(m => m.OverviewComponent)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./pages/users/users.component').then(m => m.UsersComponent)
      },
      {
        path: 'coaches',
        loadComponent: () =>
          import('./pages/coaches/coaches.component').then(m => m.CoachesComponent)
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./pages/payments/payments.component').then(m => m.PaymentsComponent)
      },
    ]
  },
  { path: '**', redirectTo: 'overview' }
];
