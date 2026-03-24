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
  templateUrl: './objekte.component.html',
  styleUrls: ['./objekte.component.scss']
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
}
