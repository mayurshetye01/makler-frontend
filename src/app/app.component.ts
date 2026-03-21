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
        🏠 Traumimmobilien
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
      background: #1a1a2e !important;
    }
    .brand-link {
      color: #e8c878;
      text-decoration: none;
      font-size: 16px;
      font-weight: 700;
      white-space: nowrap;
      letter-spacing: 0.03em;
    }
    a[mat-button],
    a[mat-button] .mdc-button__label {
      color: rgba(255,255,255,0.85) !important;
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.03em;
      border-radius: 4px;
      transition: color 0.15s;
    }
    a[mat-button]:hover,
    a[mat-button]:hover .mdc-button__label {
      color: #e8c878 !important;
      background: rgba(255,255,255,0.06) !important;
    }
    .active-link,
    .active-link .mdc-button__label {
      color: #e8c878 !important;
      border-bottom: 2px solid #c9a84c !important;
    }
    footer {
      text-align: center;
      padding: 20px 16px;
      color: #6b7280;
      font-size: 12px;
      border-top: 1px solid #e0e0e6;
      margin-top: 32px;
    }
    .mobile-menu-btn { display: none; color: rgba(255,255,255,0.85); }
    .desktop-nav { display: flex; align-items: center; }

    @media (max-width: 600px) {
      .desktop-nav { display: none; }
      .mobile-menu-btn { display: inline-flex; }
      .brand-link { font-size: 14px; }
      mat-toolbar { min-height: 48px; padding: 0 8px !important; }
    }
  `]
})
export class AppComponent {}

