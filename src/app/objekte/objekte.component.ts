import { Component, OnInit, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { ApiService } from '../core/api.service';
import { Property } from '../models/property.model';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-objekte',
  standalone: true,
   imports: [
     CommonModule,
     MatButtonModule,
     MatTableModule, MatSortModule, MatPaginatorModule,
     MatProgressSpinnerModule, MatIconModule, MatSnackBarModule,
     MatTooltipModule, MatDialogModule
   ],
  templateUrl: './objekte.component.html',
  styleUrls: ['./objekte.component.scss']
})
export class ObjekteComponent implements OnInit {
  router = inject(Router);
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  loading = true;
  columns = ['id', 'adresseobjekt', 'name1', 'objektart', 'wohnflache', 'status', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<Property>([]);
  syncing: { [id: number]: boolean } = {};

  ngOnInit(): void {
    this.loadProperties();
  }

  loadProperties(): void {
    this.loading = true;
    this.api.getProperties().subscribe({
      next: props => {
        this.dataSource.data = [...props].sort((a, b) => {
          const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return bDate - aDate;
        });
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  applyFilter(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
  }

  editProperty(id: number): void {
    this.router.navigate(['/objekterfassung', id]);
  }

  deleteProperty(id: number, address: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Objekt löschen',
        message: `Sind Sie sicher, dass Sie das Objekt "${address}" löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.`,
        confirmText: 'Löschen',
        cancelText: 'Abbrechen',
        isDangerous: true
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.api.deleteProperty(id).subscribe({
          next: () => {
            this.snack.open('Objekt gelöscht.', 'OK', { duration: 3000, panelClass: 'snack-success' });
            this.dataSource.data = this.dataSource.data.filter(p => p.id !== id);
          },
          error: () => {
            this.snack.open('Fehler beim Löschen des Objekts.', 'OK', { duration: 4000, panelClass: 'snack-error' });
          }
        });
      }
    });
  }

  syncProperty(id: number): void {
    this.syncing[id] = true;
    this.api.syncProperty(id).subscribe({
      next: () => {
        this.snack.open('Objekt erfolgreich synchronisiert.', 'OK', { duration: 3000, panelClass: 'snack-success' });
        this.loadProperties();
      },
      error: () => {
        this.snack.open('Fehler bei der Synchronisierung.', 'OK', { duration: 4000, panelClass: 'snack-error' });
        this.syncing[id] = false;
      },
      complete: () => {
        this.syncing[id] = false;
      }
    });
  }
}
