import { Component, OnInit, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { ApiService, PropertyResponse } from '../core/api.service';

@Component({
  selector: 'app-objekte',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule, MatButtonModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatChipsModule, MatProgressSpinnerModule,
    MatInputModule, MatFormFieldModule, MatIconModule
  ],
  template: `
    <div class="page-container">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;">
        <h1 style="margin:0;">🏡 Objekte</h1>
        <button mat-flat-button color="primary" (click)="router.navigate(['/objekterfassung'])">
          + Neues Objekt erfassen
        </button>
      </div>

      <mat-card>
        <mat-card-content>
          <mat-form-field appearance="outline" style="width:100%;margin-bottom:8px;">
            <mat-label>Suchen (Adresse, Name, Typ …)</mat-label>
            <input matInput (input)="applyFilter($event)" #filterInput>
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>

          <div *ngIf="loading" style="text-align:center;padding:32px;">
            <mat-spinner diameter="40" style="margin:auto;"></mat-spinner>
          </div>

          <table mat-table [dataSource]="dataSource" matSort *ngIf="!loading" style="width:100%;">

            <!-- ID -->
            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>ID</th>
              <td mat-cell *matCellDef="let row">{{ row.id }}</td>
            </ng-container>

            <!-- Adresse -->
            <ng-container matColumnDef="adresseobjekt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Adresse Objekt</th>
              <td mat-cell *matCellDef="let row">{{ row.adresseobjekt }}</td>
            </ng-container>

            <!-- Name -->
            <ng-container matColumnDef="name1">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Eigentümer</th>
              <td mat-cell *matCellDef="let row">{{ row.name1 ?? '—' }}</td>
            </ng-container>

            <!-- Objektart -->
            <ng-container matColumnDef="objektart">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Objektart</th>
              <td mat-cell *matCellDef="let row">{{ row.objektart ?? '—' }}</td>
            </ng-container>

            <!-- Wohnfläche -->
            <ng-container matColumnDef="wohnflache">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Wohnfläche</th>
              <td mat-cell *matCellDef="let row">{{ row.wohnflache != null ? (row.wohnflache + ' m²') : '—' }}</td>
            </ng-container>

            <!-- Status -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
              <td mat-cell *matCellDef="let row">
                <mat-chip [ngClass]="chipClass(row.status)" style="font-size:12px;">
                  {{ row.status }}
                </mat-chip>
              </td>
            </ng-container>

            <!-- Erstellt am -->
            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Erfasst am</th>
              <td mat-cell *matCellDef="let row">{{ row.createdAt | date:'dd.MM.yyyy HH:mm' }}</td>
            </ng-container>

            <!-- Aktionen -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let row">
                <button mat-icon-button color="primary" (click)="editProperty(row.id)" title="Bearbeiten">
                  <mat-icon>edit</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;"
                class="data-row"
                (click)="editProperty(row.id)">
            </tr>

            <!-- Empty state -->
            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell" [attr.colspan]="columns.length" style="text-align:center;padding:32px;color:#888;">
                Noch keine Objekte vorhanden.
              </td>
            </tr>

          </table>

          <mat-paginator [pageSizeOptions]="[10, 25, 50]" pageSize="10" showFirstLastButtons></mat-paginator>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .data-row { cursor: pointer; }
    .data-row:hover { background: #f5f5f5; }
    :host ::ng-deep .chip-draft    { background: #fff3e0 !important; color: #e65100 !important; }
    :host ::ng-deep .chip-synced   { background: #e8f5e9 !important; color: #2e7d32 !important; }
    :host ::ng-deep .chip-error    { background: #ffebee !important; color: #c62828 !important; }
  `]
})
export class ObjekteComponent implements OnInit {
  router = inject(Router);
  private api = inject(ApiService);

  loading = true;
  columns = ['id', 'adresseobjekt', 'name1', 'objektart', 'wohnflache', 'status', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<PropertyResponse>([]);

  @ViewChild(MatSort) set sort(s: MatSort) { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  ngOnInit(): void {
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

