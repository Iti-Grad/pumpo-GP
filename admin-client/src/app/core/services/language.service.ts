import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export type Lang = 'en' | 'ar';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private transloco = inject(TranslocoService);

  private readonly LANG_KEY = 'pumpo_admin_lang';

  readonly lang  = signal<Lang>(this.saved());
  readonly isRTL = computed(() => this.lang() === 'ar');

  constructor() {
    effect(() => {
      const l = this.lang();
      // Persist
      localStorage.setItem(this.LANG_KEY, l);
      // Apply direction + lang attribute to <html>
      document.documentElement.setAttribute('dir',  this.isRTL() ? 'rtl' : 'ltr');
      document.documentElement.setAttribute('lang', l);
      // Tell Transloco to switch locale
      this.transloco.setActiveLang(l);
    });
  }

  toggle() { this.lang.update(l => l === 'en' ? 'ar' : 'en'); }

  private saved(): Lang {
    const v = localStorage.getItem(this.LANG_KEY);
    return v === 'ar' ? 'ar' : 'en';
  }
}
