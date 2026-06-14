import { Component, EventEmitter, Output, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDialog } from '@angular/material/dialog';
import { ThemeService } from '../../core/services/theme.service';
import { LanguageService } from '../../core/services/language.service';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { NotificationService } from '../../core/services/notification.service';
import { NotificationDialogComponent } from '../../shared/components/notification-dialog/notification-dialog.component';
import { BreakpointObserver } from '@angular/cdk/layout';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule, TranslocoPipe,
    MatToolbarModule, MatIconModule, MatButtonModule,
    MatDividerModule, MatTooltipModule, MatBadgeModule,
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit {
  @Output() menuClick = new EventEmitter<void>();

  theme   = inject(ThemeService);
  lang    = inject(LanguageService);
  auth    = inject(AuthService);
  notif   = inject(NotificationService);
  private confirm = inject(ConfirmDialogService);
  private dialog  = inject(MatDialog);
  private transloco = inject(TranslocoService);
  breakpointObserver = inject(BreakpointObserver);
  isMobile = signal(false);

  ngOnInit() {
    this.breakpointObserver.observe(['(max-width: 900px)']).subscribe(result => {
      this.isMobile.set(result.matches);
    });
  }

  openNotifications(): void {
    document.body.classList.add('dialog-open');
    this.dialog.open(NotificationDialogComponent, {
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
      width:         '500px',
      maxWidth:      '95vw',
      maxHeight:     '90vh',
      autoFocus:     false,
    }).afterClosed().subscribe(() => {
      document.body.classList.remove('dialog-open');
    });
  }

  logout(): void {
    this.confirm.open({
      title:       this.transloco.translate('confirm.logout.title'),
      message:     this.transloco.translate('confirm.logout.message'),
      confirmText: this.transloco.translate('confirm.logout.confirmBtn'),
      type:        'danger',
      icon:        'logout',
    }).subscribe(confirmed => {
      if (confirmed) this.auth.logout();
    });
  }
}
