import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <div class="not-found-page">
      <div class="glow-stripe"></div>

      <div class="content">

        <!-- athlete + ghost 404 layered -->
        <div class="visual-wrap">
          <span class="ghost-code">404</span>

          <svg class="runner" viewBox="0 0 280 280" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="runner-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur"/>
                <feMerge>
                  <feMergeNode in="blur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            <!-- motion lines -->
            <line x1="8"  y1="122" x2="52" y2="122" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.4"/>
            <line x1="4"  y1="142" x2="46" y2="142" stroke="currentColor" stroke-width="2"   stroke-linecap="round" opacity="0.25"/>
            <line x1="12" y1="102" x2="50" y2="102" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.15"/>

            <!-- ground shadow -->
            <ellipse cx="158" cy="258" rx="62" ry="7" fill="currentColor" opacity="0.08"/>
            <!-- ground line -->
            <line x1="78" y1="252" x2="238" y2="252" stroke="currentColor" stroke-width="1.5" opacity="0.18"/>

            <g filter="url(#runner-glow)">
              <!-- head -->
              <circle cx="168" cy="58" r="22" fill="currentColor"/>
              <!-- torso -->
              <path d="M 162 80 C 154 104 150 125 156 155" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>
              <!-- front arm -->
              <path d="M 157 100 L 120 82"  stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
              <path d="M 120 82  L 105 105" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
              <!-- back arm -->
              <path d="M 162 102 L 196 122" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
              <path d="M 196 122 L 210 106" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
              <!-- front leg -->
              <path d="M 156 155 L 128 202" stroke="currentColor" stroke-width="10" stroke-linecap="round"/>
              <path d="M 128 202 L 102 235" stroke="currentColor" stroke-width="8"  stroke-linecap="round"/>
              <path d="M 102 235 L 82  248" stroke="currentColor" stroke-width="7"  stroke-linecap="round"/>
              <!-- back leg raised -->
              <path d="M 156 155 L 188 188" stroke="currentColor" stroke-width="10" stroke-linecap="round"/>
              <path d="M 188 188 L 210 162" stroke="currentColor" stroke-width="8"  stroke-linecap="round"/>
            </g>
          </svg>
        </div>

        <div class="divider"></div>

        <h1 class="title">ACCESS DENIED / NOT FOUND</h1>
        <p class="message">
          You might not have permission to view this page, or the URL does not exist.
        </p>

        <div class="actions">
          <button mat-stroked-button class="back-btn" (click)="goBack()">
            <mat-icon>arrow_back</mat-icon>
            Go Back
          </button>
          <button mat-flat-button class="home-btn" (click)="goHome()">
            <mat-icon>home</mat-icon>
            Client Home
          </button>
          <button mat-flat-button class="login-btn" (click)="goLogin()">
            <mat-icon>login</mat-icon>
            Login as Admin
          </button>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .not-found-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: var(--bg-default);
      position: relative;
      overflow: hidden;
    }

    .glow-stripe {
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 3px;
      background: linear-gradient(90deg, transparent 0%, rgba(var(--accent-rgb), 0.6) 50%, transparent 100%);
    }

    .content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      text-align: center;
      padding: 40px 24px;
    }

    /* ── Athlete visual ── */
    .visual-wrap {
      position: relative;
      width: 220px;
      height: 220px;
    }

    .ghost-code {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9rem;
      font-weight: 900;
      font-family: var(--font-primary);
      letter-spacing: -4px;
      line-height: 1;
      color: rgba(var(--accent-rgb), 0.06);
      user-select: none;
      z-index: 0;
    }

    .runner {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      color: var(--accent);
      z-index: 1;
    }

    /* ── Text ── */
    .divider {
      width: 48px;
      height: 3px;
      border-radius: 2px;
      background-color: var(--accent);
      box-shadow: 0 0 12px rgba(var(--accent-rgb), 0.5);
    }

    .title {
      font-size: 1.2rem;
      font-weight: 900;
      font-family: var(--font-primary);
      letter-spacing: 2px;
      color: var(--text-primary);
      margin: 0;
      text-transform: uppercase;
    }

    .message {
      font-size: 0.82rem;
      color: var(--text-disabled);
      line-height: 1.8;
      font-family: var(--font-primary);
      letter-spacing: 0.3px;
      margin: 0;
      max-width: 380px;
    }

    /* ── Buttons ── */
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-top: 8px;
    }

    .back-btn {
      font-size: 0.72rem !important;
      font-weight: 800 !important;
      letter-spacing: 1.5px !important;
      font-family: var(--font-primary) !important;
      border-radius: 6px !important;
      color: var(--text-secondary) !important;
      border-color: rgba(255, 255, 255, 0.07) !important;
      gap: 4px;

      mat-icon { font-size: 1rem; width: 1rem; height: 1rem; }

      &:hover {
        color: var(--accent) !important;
        border-color: var(--accent) !important;
        background-color: rgba(var(--accent-rgb), 0.06) !important;
      }
    }

    .home-btn {
      font-size: 0.72rem !important;
      font-weight: 900 !important;
      letter-spacing: 1.5px !important;
      font-family: var(--font-primary) !important;
      border-radius: 6px !important;
      background-color: var(--accent) !important;
      color: #0A0A0A !important;
      gap: 4px;
      box-shadow: 0 8px 20px rgba(var(--accent-rgb), 0.25) !important;

      mat-icon { font-size: 1rem; width: 1rem; height: 1rem; }

      &:hover {
        box-shadow: 0 8px 28px rgba(var(--accent-rgb), 0.4) !important;
        filter: brightness(0.92);
      }
    }

    .login-btn {
      font-size: 0.72rem !important;
      font-weight: 900 !important;
      letter-spacing: 1.5px !important;
      font-family: var(--font-primary) !important;
      border-radius: 6px !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
      color: var(--text-primary) !important;
      border: 1px solid rgba(255, 255, 255, 0.15) !important;
      gap: 4px;

      mat-icon { font-size: 1rem; width: 1rem; height: 1rem; }

      &:hover {
        background-color: rgba(255, 255, 255, 0.15) !important;
        border-color: rgba(255, 255, 255, 0.3) !important;
      }
    }

    [data-theme="light"] .home-btn { color: #fff !important; }
  `],
})
export class NotFoundComponent {
  private reactAppUrl = (window as any).__PUMPO_CLIENT_URL__ && (window as any).__PUMPO_CLIENT_URL__ !== 'PUMPO_CLIENT_URL_PLACEHOLDER'
    ? (window as any).__PUMPO_CLIENT_URL__
    : ((window.location.port === '' || window.location.port === '80')
      ? window.location.origin
      : 'http://localhost:5173');

  goBack() { window.history.back(); }
  goHome() { window.location.href = `${this.reactAppUrl}/landing`; }
  goLogin() {
    localStorage.removeItem('pumpo_admin_auth');
    window.location.href = `${this.reactAppUrl}/login`;
  }
}
