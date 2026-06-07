import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLinkActive, MatIconModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit {
  @Input() isOpen = true;
  @Output() close = new EventEmitter<void>();

  isMobile = false;

  navItems = [
    { text: 'Overview',  icon: 'dashboard',    path: '/overview'  },
    { text: 'Users',     icon: 'people',        path: '/users'     },
    { text: 'Coaches',   icon: 'sports',        path: '/coaches'   },
    { text: 'Payments',  icon: 'payments',      path: '/payments'  },
    { text: 'Analytics', icon: 'bar_chart',     path: '/analytics' },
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
