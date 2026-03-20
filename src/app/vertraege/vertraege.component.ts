import { Component, OnInit, inject, ViewChild } from '@angular/core';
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
import { MatIconModule } from '@angular/material/icon';
import { ApiService, MaklerVertragResponse, PropertyResponse } from '../core/api.service';

@Component({
  selector: 'app-vertraege',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatTableModule, MatSortModule, MatPaginatorModule, MatChipsModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatIconModule
  ],
  templateUrl: './vertraege.component.html'
})
export class VertraegeComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  properties: PropertyResponse[] = [];
  sending = false;
  columns = ['id', 'vor', 'propertyAddress', 'status', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<MaklerVertragResponse>([]);

  @ViewChild(MatSort) set sort(s: MatSort) { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  form = this.fb.group({
    propertyId: [null as number | null, Validators.required],
    vor: ['', Validators.required],
    strasse: [''], postleitzahl: [''], ort: [''],
    legitimationsdokument: [''], geburtsdatum: [''], staatsangehorigkeit: [''],
    objektart: [''], grandbuch: [''], hausnummer: [''],
    angestrebter: [null as number | null],
    vertragslaufzeit: [''], zusatzliche: [''], anmerkungen: [''], ortdatum: [''],
    email: ['', [Validators.required, Validators.email]],
    bestelltam: [''], namedesverbrauchers: [''], anschriftdesverbrauchers: [''],
    eintragung: [''], berufshaftpflichtversicherung: ['']
  });

  ngOnInit(): void {
    this.api.getProperties().subscribe({ next: p => this.properties = p });
    this.loadVertraege();
  }

  loadVertraege(): void {
    this.api.getVertraege().subscribe({ next: v => this.dataSource.data = v });
  }

  send(): void {
    if (this.form.invalid) return;
    this.sending = true;
    const raw = this.form.getRawValue();
    const payload: any = {};
    for (const [k, v] of Object.entries(raw)) { payload[k] = v === '' ? null : v; }

    this.api.sendVertrag(payload).subscribe({
      next: (res) => {
        this.sending = false;
        this.snack.open(
          `Maklervertrag wurde an ${res.email} versendet. Skribble-ID: ${res.skribbleDocumentId ?? 'n/a'}`,
          'OK', { duration: 6000, panelClass: ['snack-success'] }
        );
        this.form.reset();
        this.loadVertraege();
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

