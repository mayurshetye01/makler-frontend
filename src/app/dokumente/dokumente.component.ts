import { Component, OnInit, OnDestroy, inject, ViewChild, ViewChildren, QueryList } from '@angular/core';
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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../core/api.service';
import { Property } from '../models/property.model';
import { Document } from '../models/document.model';
import { SignaturePadComponent } from '../shared/signature-pad/signature-pad.component';

@Component({
  selector: 'app-dokumente',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatRadioModule,
    MatIconModule, MatTooltipModule,
    SignaturePadComponent
  ],
  templateUrl: './dokumente.component.html',
  styleUrl: './dokumente.component.scss'
})
export class DokumenteComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  properties: Property[] = [];
  sending = false;
  columns = ['id', 'buyerName', 'buyerEmail', 'propertyAddress', 'status', 'createdAt', 'pdf'];
  dataSource = new MatTableDataSource<Document>([]);
  sentTableOpen = false;

  maklerSignature: string | null = null;
  kaeuferSignature: string | null = null;

  @ViewChildren(SignaturePadComponent) signaturePads!: QueryList<SignaturePadComponent>;
  @ViewChild(MatSort) set sort(s: MatSort) { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  form = this.fb.group({
    propertyId:           [null as number | null, Validators.required],
    buyerName:            ['', Validators.required],
    buyerEmail:           ['', [Validators.required, Validators.email]],
    buyerStrasse:         [''],
    buyerHausnummer:      [''],
    buyerPlz:             [''],
    buyerOrt:             [''],
    kaufpreis:            [null as number | null],
    reservierungsgebuehr: [null as number | null],
    gebuehrInWorten:      [''],
    zahlungsart:          ['Überweisung'],
    reservierungVon:      [''],
    reservierungBis:      ['']
  });

  get sendLabel(): string {
    if (!this.maklerSignature) return 'Kaufabsichtserklärung versenden';
    if(!this.kaeuferSignature) return 'Ohne Käufer-Unterschrift versenden';
    return 'Kaufabsichtserklärung versenden';
  }

  get canSend(): boolean {
    return this.form.valid && !!this.maklerSignature;
  }

  ngOnInit(): void {
    this.api.getProperties().subscribe({ next: p => this.properties = p });
    this.loadDocuments();
    this.sentTableOpen = localStorage.getItem('dokumente_sentTableOpen') === 'true';
  }

  ngOnDestroy(): void {}

  loadDocuments(): void {
    this.api.getDocuments().subscribe({
      next: d => {
        this.dataSource.data = [...d].sort((a, b) => {
          const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return bDate - aDate;
        });
      }
    });
  }

  onMaklerSignature(sig: string | null): void { this.maklerSignature = sig; }
  onKaeuferSignature(sig: string | null): void { this.kaeuferSignature = sig; }

  openPdf(id: number): void {
    this.api.downloadDocumentPdf(id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => window.URL.revokeObjectURL(url), 10000);
    });
  }

  send(): void {
    if (!this.canSend) return;
    this.sending = true;
    const raw = this.form.getRawValue();
    const payload: any = {};
    for (const [k, v] of Object.entries(raw)) { payload[k] = v === '' ? null : v; }
    payload['maklerSignatureBase64'] = this.maklerSignature;
    payload['kaeuferSignatureBase64'] = this.kaeuferSignature;

    this.api.sendDocument(payload).subscribe({
      next: (res) => {
        this.sending = false;
        const statusMsg = this.statusLabel(res.status ?? '');
        this.snack.open(
          `Dokument an ${res.buyerEmail} versendet. Status: ${statusMsg}`,
          'OK', { duration: 6000, panelClass: ['snack-success'] }
        );
        this.form.reset({ zahlungsart: 'Überweisung' });
        this.maklerSignature = null;
        this.kaeuferSignature = null;
        this.signaturePads.forEach(pad => pad.reset());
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
    const map: Record<string, string> = {
      SENT_MAKLER_SIGNED: 'Versendet (Makler unterschrieben)',
      SENT_FULLY_SIGNED:  'Versendet (vollständig unterschrieben)',
      EMAIL_FAILED:       'PDF gespeichert – E-Mail fehlgeschlagen',
    };
    return map[status] ?? status;
  }

  toggleSentTable(): void {
    this.sentTableOpen = !this.sentTableOpen;
    localStorage.setItem('dokumente_sentTableOpen', String(this.sentTableOpen));
  }
}
