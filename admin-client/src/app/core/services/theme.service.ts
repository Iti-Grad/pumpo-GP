import { Injectable, signal, effect } from '@angular/core';

type ThemeMode = 'dark' | 'light';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'pumpo_admin_theme';
  
  // Initialize with dark mode or saved mode
  readonly mode = signal<ThemeMode>(this.getSavedTheme());

  constructor() {
    // Effect to persist theme and apply to body when signal changes
    effect(() => {
      const currentMode = this.mode();
      localStorage.setItem(this.THEME_KEY, currentMode);
      document.body.setAttribute('data-theme', currentMode);
    });
  }

  private getSavedTheme(): ThemeMode {
    const saved = localStorage.getItem(this.THEME_KEY) as ThemeMode;
    return saved === 'light' ? 'light' : 'dark';
  }

  toggleTheme() {
    this.mode.update(m => m === 'dark' ? 'light' : 'dark');
  }
}
