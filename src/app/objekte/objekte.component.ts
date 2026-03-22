import { Component, OnInit, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { ApiService, PropertyResponse } from '../core/api.service';

@Component({
  selector: 'app-objekte',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatProgressSpinnerModule, MatIconModule
  ],
  template: `
    <div class="obj-layout">
      <div class="list-header">
        <h1 style="margin:0;">Objekte</h1>
        <button mat-flat-button color="primary" (click)="router.navigate(['/objekterfassung'])">
          <mat-icon>add</mat-icon> Neues Objekt
        </button>
      </div>

      <div class="dok-card">

        <!-- Search bar inside card header -->
        <div class="obj-card-header">
          <div class="search-bar">
            <mat-icon class="search-icon">search</mat-icon>
            <input class="search-input" type="text"
                   placeholder="Suchen (Adresse, Name, Typ …)"
                   (input)="applyFilter($event)" #filterInput>
          </div>
        </div>

        <!-- Loading -->
        <div *ngIf="loading" style="text-align:center;padding:32px;">
          <mat-spinner diameter="36" style="margin:auto;"></mat-spinner>
        </div>

        <!-- Mobile: card list -->
        <div class="mobile-list" *ngIf="!loading && isMobile">
          <div *ngFor="let row of dataSource.filteredData"
               class="mobile-row-card" (click)="editProperty(row.id)">
            <div class="mobile-row-main">
              <span class="mobile-row-address">{{ row.adresseobjekt }}</span>
              <span class="status-chip status-chip-{{ row.status }}">{{ row.status }}</span>
            </div>
            <div class="mobile-row-meta">
              <span *ngIf="row.name1">👤 {{ row.name1 }}</span>
              <span *ngIf="row.objektart">🏠 {{ row.objektart }}</span>
              <span *ngIf="row.wohnflache">📐 {{ row.wohnflache }} m²</span>
            </div>
            <div class="mobile-row-footer">
              <span style="color:#aaa;font-size:11px;">{{ row.createdAt | date:'dd.MM.yyyy' }}</span>
              <button mat-icon-button color="primary"
                      (click)="editProperty(row.id); $event.stopPropagation()">
                <mat-icon style="font-size:18px;">edit</mat-icon>
              </button>
            </div>
          </div>
          <div *ngIf="dataSource.filteredData.length === 0"
               style="text-align:center;padding:24px;color:#888;">
            Noch keine Objekte vorhanden.
          </div>
        </div>

        <!-- Desktop: table -->
        <div class="table-scroll-wrapper" style="border:none;border-radius:0;"
             *ngIf="!loading && !isMobile">
          <table mat-table [dataSource]="dataSource" matSort class="full-width">

            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>ID</th>
              <td mat-cell *matCellDef="let row">{{ row.id }}</td>
            </ng-container>

            <ng-container matColumnDef="adresseobjekt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Adresse Objekt</th>
              <td mat-cell *matCellDef="let row">{{ row.adresseobjekt }}</td>
            </ng-container>

            <ng-container matColumnDef="name1">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Eigentümer</th>
              <td mat-cell *matCellDef="let row">{{ row.name1 ?? '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="objektart">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Objektart</th>
              <td mat-cell *matCellDef="let row">{{ row.objektart ?? '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="wohnflache">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Wohnfläche</th>
              <td mat-cell *matCellDef="let row">{{ row.wohnflache != null ? (row.wohnflache + ' m²') : '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
              <td mat-cell *matCellDef="let row">
                <span class="status-chip status-chip-{{ row.status }}">{{ row.status }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Erfasst am</th>
              <td mat-cell *matCellDef="let row">{{ row.createdAt | date:'dd.MM.yyyy HH:mm' }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let row">
                <button mat-icon-button color="primary"
                        (click)="editProperty(row.id); $event.stopPropagation()" title="Bearbeiten">
                  <mat-icon>edit</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;"
                class="data-row" (click)="editProperty(row.id)"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell" [attr.colspan]="columns.length"
                  style="text-align:center;padding:32px;color:#888;">
                Noch keine Objekte vorhanden.
              </td>
            </tr>
          </table>
        </div>

        <mat-paginator [pageSizeOptions]="[10,25,50]" pageSize="10"
                       showFirstLastButtons></mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    /* ── Page layout — matches 720px column ── */
    .obj-layout {
      max-width: 720px;
      margin: 20px auto;
      padding: 0 16px 80px;
    }

    .list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      flex-wrap: wrap;
      gap: 8px;
    }

    /* ── Card chrome — identical to dok-card ── */
    .dok-card {
      border-radius: 10px;
      border: 1px solid #E2E8F0;
      background: #fff;
      box-shadow: 0 1px 4px rgba(0,0,0,0.07);
      overflow: hidden;
    }

    .obj-card-header {
      padding: 10px 14px;
      border-bottom: 1px solid #E2E8F0;
    }

    /* ── Search bar ── */
    .search-bar { position: relative; }
    .search-icon {
      position: absolute;
      left: 10px; top: 50%;
      transform: translateY(-50%);
      font-size: 16px; width: 16px; height: 16px;
      color: #94A3B8; pointer-events: none;
    }
    .search-input {
      width: 100%; box-sizing: border-box;
      height: 34px;
      padding: 0 12px 0 34px;
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      font-size: 13px; color: #0F172A;
      background: #fff; outline: none;
      font-family: inherit;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .search-input::placeholder { color: #94A3B8; font-size: 12px; }
    .search-input:focus {
      border-color: #3B82F6;
      box-shadow: 0 0 0 3px rgba(59,130,246,0.12);
    }

    /* ── Table ── */
    .full-width { width: 100%; }
    .data-row { cursor: pointer; }
    .data-row:hover { background: #EFF6FF !important; }

    /* ── Mobile card list ── */
    .mobile-list { padding: 10px 12px; }
    .mobile-row-card {
      border: 1px solid #E2E8F0;
      border-left: 3px solid #3B82F6;
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 8px;
      cursor: pointer;
      background: #fff;
      transition: box-shadow 0.15s;
    }
    .mobile-row-card:active { box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .mobile-row-main {
      display: flex; justify-content: space-between;
      align-items: flex-start; gap: 8px; margin-bottom: 6px;
    }
    .mobile-row-address { font-weight: 600; font-size: 14px; color: #0F172A; flex: 1; line-height: 1.3; }
    .mobile-row-meta { display: flex; flex-wrap: wrap; gap: 8px; font-size: 12px; color: #64748B; margin-bottom: 6px; }
    .mobile-row-footer {
      display: flex; justify-content: space-between; align-items: center;
      border-top: 1px solid #F1F5F9; padding-top: 6px;
    }

    @media (max-width: 600px) {
      .obj-layout { padding: 0 8px 80px; }
      .list-header { flex-direction: column; align-items: flex-start; }
      .list-header button { width: 100%; }
    }
  `]
})
export class ObjekteComponent implements OnInit {
  router = inject(Router);
  private api = inject(ApiService);
  private bp = inject(BreakpointObserver);

  loading = true;
  isMobile = false;
  columns = ['id', 'adresseobjekt', 'name1', 'objektart', 'wohnflache', 'status', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<PropertyResponse>([]);

  @ViewChild(MatSort) set sort(s: MatSort) { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  ngOnInit(): void {
    this.bp.observe([Breakpoints.XSmall, Breakpoints.Small]).subscribe(r => {
      this.isMobile = r.matches;
    });
    this.api.getProperties().subscribe({
      next: props => {
        this.dataSource.data = props;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
  }

  editProperty(id: number): void {
    this.router.navigate(['/objekterfassung', id]);
  }

  chipClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'SYNCED_TO_ONOFFICE': return 'chip-synced';
      case 'DRAFT': return 'chip-draft';
      default: return 'chip-error';
    }
  }
}
