import { Component, EventEmitter, Output, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ThemeService } from '../../core/services/theme.service';
import { LanguageService } from '../../core/services/language.service';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { BreakpointObserver } from '@angular/cdk/layout';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule, TranslocoPipe,
    MatToolbarModule, MatIconModule, MatButtonModule,
    MatDividerModule, MatTooltipModule,
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit {
  @Output() menuClick = new EventEmitter<void>();

  theme = inject(ThemeService);
  lang = inject(LanguageService);
  auth = inject(AuthService);
  private confirm = inject(ConfirmDialogService);
  private transloco = inject(TranslocoService);
  breakpointObserver = inject(BreakpointObserver);
  isMobile = signal(false);

  ngOnInit() {
    this.breakpointObserver.observe(['(max-width: 900px)']).subscribe(result => {
      this.isMobile.set(result.matches);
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
