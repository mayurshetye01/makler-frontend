import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../core/api.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <h1 style="margin-bottom:24px;">Dashboard</h1>

      <div class="tile-row">
        <!-- Objekte -->
        <mat-card class="tile clickable-tile" routerLink="/objekte">
          <div class="tile-accent"></div>
          <mat-card-header>
            <mat-card-title>🏡 Objekte</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="count">{{ propertyCount !== null ? propertyCount : '...' }}</div>
            <div class="label">Erfasste Objekte</div>
          </mat-card-content>
          <mat-card-actions>
            <a mat-flat-button color="primary" routerLink="/objekterfassung" (click)="$event.stopPropagation()">+ Neues Objekt</a>
          </mat-card-actions>
        </mat-card>

        <!-- Verträge -->
        <mat-card class="tile clickable-tile" routerLink="/vertraege">
          <div class="tile-accent"></div>
          <mat-card-header>
            <mat-card-title>📄 Verträge</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="count">{{ vertragCount !== null ? vertragCount : '...' }}</div>
            <div class="label">Versendete Verträge</div>
          </mat-card-content>
          <mat-card-actions>
            <a mat-flat-button color="primary" routerLink="/vertraege">Neuen Vertrag →</a>
          </mat-card-actions>
        </mat-card>

        <!-- Dokumente -->
        <mat-card class="tile clickable-tile" routerLink="/dokumente">
          <div class="tile-accent"></div>
          <mat-card-header>
            <mat-card-title>✍️ Dokumente</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="count">{{ pendingDocCount !== null ? pendingDocCount : '...' }}</div>
            <div class="label">Ausstehende Signaturen</div>
          </mat-card-content>
          <mat-card-actions>
            <a mat-flat-button color="primary" routerLink="/dokumente">Dokument senden →</a>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .tile-row {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }
    .tile {
      flex: 1 1 240px;
      min-width: 200px;
      overflow: hidden;
      position: relative;
    }
    .tile-accent {
      height: 4px;
      background: linear-gradient(90deg, #c9a84c, #e8c878);
      margin: -16px -16px 0 -16px;
      border-radius: 10px 10px 0 0;
    }
    .count {
      font-size: 48px;
      font-weight: 300;
      color: #1a1a2e;
      margin: 16px 0 4px;
      line-height: 1;
    }
    .label {
      color: #6b7280;
      font-size: 13px;
      margin-bottom: 8px;
    }
    mat-card-actions { padding: 8px 16px 16px; }
    .clickable-tile {
      cursor: pointer;
      transition: box-shadow 0.2s, transform 0.15s;
    }
    .clickable-tile:hover {
      box-shadow: 0 8px 24px rgba(26,26,46,0.14) !important;
      transform: translateY(-2px);
    }
    @media (max-width: 600px) {
      .tile-row { flex-direction: column; gap: 12px; }
      .tile { flex: 1 1 100%; min-width: unset; }
      .count { font-size: 36px; }
      a[mat-flat-button] { width: 100%; display: block; text-align: center; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);

  propertyCount: number | null = null;
  vertragCount: number | null = null;
  pendingDocCount: number | null = null;

  ngOnInit(): void {
    forkJoin({
      properties: this.api.getProperties(),
      vertraege: this.api.getVertraege(),
      documents: this.api.getDocuments()
    }).subscribe({
      next: ({ properties, vertraege, documents }) => {
        this.propertyCount = properties.length;
        this.vertragCount = vertraege.length;
        this.pendingDocCount = documents.filter(d => d.status === 'PENDING').length;
      },
      error: () => {
        this.propertyCount = 0;
        this.vertragCount = 0;
        this.pendingDocCount = 0;
      }
    });
  }
}
