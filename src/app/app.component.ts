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
        <a mat-button routerLink="/objekte"         routerLinkActive="active-link">Objekte</a>
        <a mat-button routerLink="/objekterfassung" routerLinkActive="active-link">Erfassung</a>
        <a mat-button routerLink="/vertraege"       routerLinkActive="active-link">Verträge</a>
        <a mat-button routerLink="/dokumente"       routerLinkActive="active-link">Dokumente</a>
      </div>

      <!-- Mobile hamburger (hidden on desktop) -->
      <button mat-icon-button class="mobile-menu-btn" [matMenuTriggerFor]="mobileMenu" aria-label="Navigation">
        <mat-icon>menu</mat-icon>
      </button>
      <mat-menu #mobileMenu="matMenu">
        <a mat-menu-item routerLink="/">Dashboard</a>
        <a mat-menu-item routerLink="/objekte">Objekte</a>
        <a mat-menu-item routerLink="/objekterfassung">Objekterfassung</a>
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
    mat-toolbar { position: sticky; top: 0; z-index: 100; min-height: 56px; }
    .brand-link { color: white; text-decoration: none; font-size: 16px; font-weight: 600; white-space: nowrap; }
    a[mat-button] { color: white; }
    .active-link { border-bottom: 2px solid white; }
    footer { text-align: center; padding: 20px 16px; color: #888; font-size: 12px; }

    .mobile-menu-btn { display: none; color: white; }
    .desktop-nav { display: flex; }

    @media (max-width: 600px) {
      .desktop-nav { display: none; }
      .mobile-menu-btn { display: inline-flex; }
      .brand-link { font-size: 15px; }
      mat-toolbar { min-height: 48px; padding: 0 8px; }
    }
  `]
})
export class AppComponent {}

