import { Component, EventEmitter, HostListener, Input, OnInit, Output, inject } from '@angular/core';
import { RouterModule, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, RouterLinkActive, MatIconModule, TranslocoPipe],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit {
  @Input() isOpen = true;
  @Output() close = new EventEmitter<void>();

  lang = inject(LanguageService);
  isMobile = false;

  navItems = [
    { key: 'nav.overview',      icon: 'dashboard',    path: '/overview'      },
    { key: 'nav.users',         icon: 'people',        path: '/users'         },
    { key: 'nav.coaches',       icon: 'sports',        path: '/coaches'       },
    { key: 'nav.subscriptions', icon: 'card_membership', path: '/subscriptions' },
    { key: 'nav.payments',      icon: 'payments',      path: '/payments'      },
    { key: 'nav.community',     icon: 'forum',         path: '/community'     },
    { key: 'nav.analytics',     icon: 'bar_chart',     path: '/analytics'     },
  ];

  ngOnInit() { this.checkScreenSize(); }

  @HostListener('window:resize')
  onResize() { this.checkScreenSize(); }

  private checkScreenSize() {
    this.isMobile = window.innerWidth <= 900;
    if (this.isMobile && this.isOpen) this.close.emit();
  }

  onNavItemClick() {
    if (this.isMobile) this.close.emit();
  }
}
