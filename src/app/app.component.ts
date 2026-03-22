import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar>
      <a routerLink="/" class="brand-link">
        <span class="brand-logo-wrap">
          <img src="traum-immobilien-logo.png" alt="Traum Immobilien" class="brand-logo">
        </span>
      </a>
      <span class="spacer"></span>

      <nav class="nav">
        <a routerLink="/objekte"   routerLinkActive="active-link" class="nav-link">
          <mat-icon>home_work</mat-icon>
          <span class="nav-label">Objekte</span>
        </a>
        <a routerLink="/vertraege" routerLinkActive="active-link" class="nav-link">
          <mat-icon>description</mat-icon>
          <span class="nav-label">Verträge</span>
        </a>
        <a routerLink="/dokumente" routerLinkActive="active-link" class="nav-link">
          <mat-icon>send</mat-icon>
          <span class="nav-label">Dokumente</span>
        </a>
      </nav>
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
      padding: 0 16px;
    }

    /* Logo pill */
    .brand-link {
      display: flex;
      align-items: center;
      text-decoration: none;
      flex-shrink: 0;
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

    .spacer { flex: 1; }

    /* Unified nav — desktop and mobile */
    .nav {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .nav-link {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1px;
      text-decoration: none;
      color: rgba(255,255,255,0.75) !important;
      padding: 6px 12px;
      border-radius: 6px;
      transition: color 0.15s, background 0.15s;
      min-width: 60px;
    }
    .nav-link mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      line-height: 20px;
      color: rgba(255,255,255,0.75) !important;
    }
    .nav-label {
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.03em;
      white-space: nowrap;
      color: rgba(255,255,255,0.75) !important;
    }

    .nav-link:hover {
      color: #ffffff !important;
      background: rgba(255,255,255,0.08);
    }
    .nav-link:hover mat-icon,
    .nav-link:hover .nav-label {
      color: #ffffff !important;
    }

    .nav-link.active-link,
    .nav-link.active-link mat-icon,
    .nav-link.active-link .nav-label {
      color: #ffffff !important;
    }
    .nav-link.active-link mat-icon {
      color: #3B82F6 !important;
    }
    .nav-link.active-link .nav-label {
      color: #3B82F6 !important;
      font-weight: 700;
    }

    footer {
      text-align: center;
      padding: 20px 16px;
      color: #6b7280;
      font-size: 12px;
      border-top: 1px solid #E2E8F0;
      margin-top: 32px;
    }

    /* Mobile — tighten padding, shrink label */
    @media (max-width: 480px) {
      mat-toolbar { padding: 0 10px; min-height: 50px; }
      .nav-link { padding: 4px 8px; min-width: 44px; }
      .nav-link mat-icon { font-size: 18px; width: 18px; height: 18px; }
      .nav-label { font-size: 9px; }
      .brand-logo-wrap { padding: 3px 8px; }
      .brand-logo { height: 24px; }
    }
  `]
})
export class AppComponent {}
