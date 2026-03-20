import { Component, OnInit, OnDestroy, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { interval, Subscription } from 'rxjs';
import { ApiService, DocumentResponse, PropertyResponse } from '../core/api.service';

@Component({
  selector: 'app-dokumente',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatTableModule, MatSortModule, MatPaginatorModule, MatChipsModule,
    MatProgressSpinnerModule, MatSnackBarModule
  ],
  templateUrl: './dokumente.component.html'
})
export class DokumenteComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  private pollSub?: Subscription;

  properties: PropertyResponse[] = [];
  sending = false;
  columns = ['id', 'buyerName', 'buyerEmail', 'propertyAddress', 'status', 'createdAt'];
  dataSource = new MatTableDataSource<DocumentResponse>([]);

  @ViewChild(MatSort) set sort(s: MatSort) { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  form = this.fb.group({
    propertyId: [null as number | null, Validators.required],
    buyerName:  ['', Validators.required],
    buyerEmail: ['', [Validators.required, Validators.email]]
  });

  ngOnInit(): void {
    this.api.getProperties().subscribe({ next: p => this.properties = p });
    this.loadDocuments();
    // Poll every 30 seconds for signature status updates from Skribble webhook
    this.pollSub = interval(30000).subscribe(() => this.loadDocuments());
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
  }

  loadDocuments(): void {
    this.api.getDocuments().subscribe({ next: d => this.dataSource.data = d });
  }

  send(): void {
    if (this.form.invalid) return;
    this.sending = true;
    const { propertyId, buyerName, buyerEmail } = this.form.getRawValue();

    this.api.sendDocument({ propertyId: propertyId!, buyerName: buyerName!, buyerEmail: buyerEmail! }).subscribe({
      next: (res) => {
        this.sending = false;
        this.snack.open(
          `Dokument an ${res.buyerEmail} versendet. Signatur-Status: AUSSTEHEND.`,
          'OK', { duration: 6000, panelClass: ['snack-success'] }
        );
        this.form.reset();
        this.loadDocuments();
      },
      error: (err) => {
        this.sending = false;
        const msg = err?.error?.message ?? err?.error ?? err?.message ?? 'Unbekannter Fehler';
        this.snack.open(`Fehler: ${msg}`, 'OK', { duration: 8000, panelClass: ['snack-error'] });
      }
    });
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = { PENDING: 'Ausstehend', SIGNED: 'Unterzeichnet', DECLINED: 'Abgelehnt' };
    return map[status] ?? status;
  }
}

