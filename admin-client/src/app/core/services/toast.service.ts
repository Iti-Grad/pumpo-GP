import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ToastComponent, ToastType } from '../../shared/components/toast/toast.component';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private snack = inject(MatSnackBar);

  success(message: string, duration = 3000): void {
    this.show(message, 'success', duration);
  }

  error(message: string, duration = 4000): void {
    this.show(message, 'error', duration);
  }

  private show(message: string, type: ToastType, duration: number): void {
    this.snack.openFromComponent(ToastComponent, {
      data: { message, type },
      duration,
      panelClass: ['pumpo-toast', `pumpo-toast-${type}`],
    });
  }
}
