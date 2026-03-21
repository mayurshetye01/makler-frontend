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
          <mat-card-header>
            <mat-card-title>🏡 Objekte</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="count">{{ propertyCount !== null ? propertyCount : '...' }}</div>
            <div class="label">erfasst — klicken zum Anzeigen</div>
          </mat-card-content>
          <mat-card-actions>
            <a mat-flat-button color="primary" routerLink="/objekterfassung" (click)="$event.stopPropagation()">Neues Objekt erfassen →</a>
          </mat-card-actions>
        </mat-card>

        <!-- Verträge -->
        <mat-card class="tile">
          <mat-card-header>
            <mat-card-title>📄 Verträge</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="count">{{ vertragCount !== null ? vertragCount : '...' }}</div>
            <div class="label">versendet</div>
          </mat-card-content>
          <mat-card-actions>
            <a mat-flat-button color="primary" routerLink="/vertraege">Neuen Vertrag erstellen →</a>
          </mat-card-actions>
        </mat-card>

        <!-- Dokumente -->
        <mat-card class="tile">
          <mat-card-header>
            <mat-card-title>✍️ Dokumente</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="count">{{ pendingDocCount !== null ? pendingDocCount : '...' }}</div>
            <div class="label">ausstehend</div>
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
    }
    .count {
      font-size: 48px;
      font-weight: 300;
      color: #333;
      margin: 16px 0 4px;
    }
    .label {
      color: #888;
      font-size: 14px;
      margin-bottom: 8px;
    }
    mat-card-actions {
      padding: 8px 16px 16px;
    }
    .clickable-tile {
      cursor: pointer;
      transition: box-shadow 0.2s;
    }
    .clickable-tile:hover {
      box-shadow: 0 4px 16px rgba(21,101,192,0.18);
    }
    @media (max-width: 600px) {
      .tile-row {
        flex-direction: column;
        gap: 12px;
      }
      .tile {
        flex: 1 1 100%;
        min-width: unset;
      }
      .count {
        font-size: 36px;
      }
      a[mat-flat-button] {
        width: 100%;
        display: block;
        text-align: center;
      }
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

