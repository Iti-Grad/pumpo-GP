import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, map, tap } from 'rxjs';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private dialog = inject(MatDialog);

  open(data: ConfirmDialogData): Observable<boolean> {
    document.body.classList.add('dialog-open');

    return this.dialog.open(ConfirmDialogComponent, {
      data,
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
      width: '420px',
      maxWidth: '90vw',
      disableClose: true,
      autoFocus: false,
    }).afterClosed().pipe(
      // Only remove the blur when every dialog is closed — if a parent dialog
      // (e.g. post detail) is still open, the blur must stay.
      tap(() => {
        if (this.dialog.openDialogs.length === 0) {
          document.body.classList.remove('dialog-open');
        }
      }),
      map(result => !!result),
    );
  }
}
