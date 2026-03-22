import { Component, OnInit, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../core/api.service';
import { Property } from '../models/property.model';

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
        <button class="add-btn" (click)="router.navigate(['/objekterfassung'])">
          <mat-icon>add</mat-icon> Neu Erfassung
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

        <!-- Single table — responsive via CSS -->
        <div class="table-scroll-wrapper" *ngIf="!loading">
          <table mat-table [dataSource]="dataSource" matSort class="full-width">

            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-id">ID</th>
              <td mat-cell *matCellDef="let row" class="col-id">{{ row.id }}</td>
            </ng-container>

            <ng-container matColumnDef="adresseobjekt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Adresse</th>
              <td mat-cell *matCellDef="let row">{{ row.adresseobjekt }}</td>
            </ng-container>

            <ng-container matColumnDef="name1">
              <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-hide-sm">Eigentümer</th>
              <td mat-cell *matCellDef="let row" class="col-hide-sm">{{ row.name1 ?? '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="objektart">
              <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-hide-sm">Objektart</th>
              <td mat-cell *matCellDef="let row" class="col-hide-sm">{{ row.objektart ?? '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="wohnflache">
              <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-hide-sm">Wohnfläche</th>
              <td mat-cell *matCellDef="let row" class="col-hide-sm">{{ row.wohnflache != null ? (row.wohnflache + ' m²') : '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
              <td mat-cell *matCellDef="let row">
                <span class="status-chip status-chip-{{ row.status }}">{{ row.status }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-hide-sm">Erfasst am</th>
              <td mat-cell *matCellDef="let row" class="col-hide-sm">{{ row.createdAt | date:'dd.MM.yyyy' }}</td>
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
      gap: 8px;
    }

    .add-btn {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      height: 28px;
      padding: 0 10px;
      font-size: 12px;
      font-weight: 600;
      color: var(--brand-accent);
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      border-radius: 6px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s, box-shadow 0.15s;
      font-family: inherit;
    }
    .add-btn mat-icon { font-size: 15px; width: 15px; height: 15px; line-height: 15px; }
    .add-btn:hover { background: #DBEAFE; box-shadow: 0 1px 4px rgba(59,130,246,0.2); }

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

    .search-bar { position: relative; }
    .search-icon {
      position: absolute; left: 10px; top: 50%;
      transform: translateY(-50%);
      font-size: 16px; width: 16px; height: 16px;
      color: #94A3B8; pointer-events: none;
    }
    .search-input {
      width: 100%; box-sizing: border-box; height: 34px;
      padding: 0 12px 0 34px;
      border: 1px solid #CBD5E1; border-radius: 6px;
      font-size: 13px; color: #0F172A; background: #fff;
      outline: none; font-family: inherit;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .search-input::placeholder { color: #94A3B8; font-size: 12px; }
    .search-input:focus { border-color: #3B82F6; box-shadow: 0 0 0 3px rgba(59,130,246,0.12); }

    .table-scroll-wrapper { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; }
    .full-width { width: 100%; }
    .data-row { cursor: pointer; }
    .data-row:hover { background: #EFF6FF !important; }

    /* Hide less-important columns on narrow screens */
    @media (max-width: 600px) {
      .obj-layout { padding: 0 8px 80px; }
      .col-hide-sm { display: none !important; }
      .col-id { display: none !important; }
    }
  `]
})
export class ObjekteComponent implements OnInit {
  router = inject(Router);
  private api = inject(ApiService);

  loading = true;
  columns = ['id', 'adresseobjekt', 'name1', 'objektart', 'wohnflache', 'status', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<Property>([]);

  @ViewChild(MatSort) set sort(s: MatSort) { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  ngOnInit(): void {
    this.api.getProperties().subscribe({
      next: props => { this.dataSource.data = props; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  applyFilter(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
  }

  editProperty(id: number): void {
    this.router.navigate(['/objekterfassung', id]);
  }
}
