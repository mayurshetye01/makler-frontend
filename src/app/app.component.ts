import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule],
  template: `
    <mat-toolbar color="primary">
      <a routerLink="/" class="brand-link">
        <span class="brand-logo-wrap">
          <img src="traum-immobilien-logo.png" alt="Traum Immobilien" class="brand-logo">
        </span>
      </a>
      <span class="spacer"></span>

      <!-- Desktop nav (hidden on mobile) -->
      <div class="desktop-nav">
        <a mat-button routerLink="/objekte"   routerLinkActive="active-link">Objekte</a>
        <a mat-button routerLink="/vertraege" routerLinkActive="active-link">Verträge</a>
        <a mat-button routerLink="/dokumente" routerLinkActive="active-link">Dokumente</a>
      </div>

      <!-- Mobile hamburger (hidden on desktop) -->
      <button mat-icon-button class="mobile-menu-btn" [matMenuTriggerFor]="mobileMenu" aria-label="Navigation">
        <mat-icon>menu</mat-icon>
      </button>
      <mat-menu #mobileMenu="matMenu">
        <a mat-menu-item routerLink="/">Dashboard</a>
        <a mat-menu-item routerLink="/objekte">Objekte</a>
        <a mat-menu-item routerLink="/vertraege">Verträge</a>
        <a mat-menu-item routerLink="/dokumente">Dokumente</a>
      </mat-menu>
    </mat-toolbar>

    <router-outlet />

    <footer>
      <p>© 2026 Traumimmobilien Projekt — Nur für internen Gebrauch.</p>
    </footer>
  `,
  styles: [`
    mat-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      min-height: 56px;
      background: #111827 !important;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      box-shadow: 0 1px 8px rgba(0,0,0,0.3) !important;
    }

    /* Logo pill — white badge on dark bar */
    .brand-link {
      display: flex;
      align-items: center;
      text-decoration: none;
      padding: 4px 0;
    }
    .brand-logo-wrap {
      display: flex;
      align-items: center;
      background: #ffffff;
      border-radius: 8px;
      padding: 4px 10px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.25);
    }
    .brand-logo {
      height: 28px;
      width: auto;
      object-fit: contain;
      display: block;
    }

    /* Nav links */
    a[mat-button],
    a[mat-button] .mdc-button__label {
      color: rgba(255,255,255,0.75) !important;
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.03em;
      border-radius: 4px;
      transition: color 0.15s, background 0.15s;
    }
    a[mat-button]:hover,
    a[mat-button]:hover .mdc-button__label {
      color: #ffffff !important;
      background: rgba(255,255,255,0.08) !important;
    }
    .active-link,
    .active-link .mdc-button__label {
      color: #ffffff !important;
      font-weight: 600 !important;
      border-bottom: 2px solid #3B82F6 !important;
    }

    .mobile-menu-btn { display: none; color: rgba(255,255,255,0.75) !important; }
    .desktop-nav { display: flex; align-items: center; }

    footer {
      text-align: center;
      padding: 20px 16px;
      color: #6b7280;
      font-size: 12px;
      border-top: 1px solid #E2E8F0;
      margin-top: 32px;
    }

    @media (max-width: 600px) {
      .desktop-nav { display: none; }
      .mobile-menu-btn { display: inline-flex; }
      mat-toolbar { min-height: 48px; padding: 0 8px !important; }
    }
  `]
})
export class AppComponent {}

