import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule],
  template: `
    <mat-toolbar color="primary">
      <a routerLink="/" style="color:white;text-decoration:none;font-size:18px;font-weight:500;">
        🏠 Traumimmobilien Projekt
      </a>
      <span class="spacer"></span>
      <a mat-button routerLink="/objekte"          routerLinkActive="active-link">Objekte</a>
      <a mat-button routerLink="/objekterfassung" routerLinkActive="active-link">Objekterfassung</a>
      <a mat-button routerLink="/vertraege"       routerLinkActive="active-link">Verträge</a>
      <a mat-button routerLink="/dokumente"       routerLinkActive="active-link">Dokumente</a>
    </mat-toolbar>

    <router-outlet />

    <footer>
      <p>© 2026 Traumimmobilien Projekt — Nur für internen Gebrauch.</p>
    </footer>
  `,
  styles: [`
    mat-toolbar { position: sticky; top: 0; z-index: 100; }
    a[mat-button] { color: white; }
    .active-link { border-bottom: 2px solid white; }
    footer {
      text-align: center;
      padding: 24px;
      color: #888;
      font-size: 13px;
    }
  `]
})
export class AppComponent {}

