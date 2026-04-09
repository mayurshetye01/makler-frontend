import { Component, OnInit, OnDestroy, inject, ViewChild, ViewChildren, QueryList } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ApiService } from '../core/api.service';
import { MaklerVertrag } from '../models/makler-vertrag.model';
import { SignaturePadComponent } from '../shared/signature-pad/signature-pad.component';

@Component({
  selector: 'app-vertraege',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatInputModule, MatButtonModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatProgressSpinnerModule, MatSnackBarModule,
    MatIconModule, MatTooltipModule, MatCheckboxModule,
    SignaturePadComponent
  ],
  templateUrl: './vertraege.component.html',
  styleUrl: './vertraege.component.scss'
})
export class VertraegeComponent implements OnInit, OnDestroy {
  private api   = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb    = inject(FormBuilder);

   sending = false;
   columns = ['id', 'verkaeuferNameFirma', 'verkaeuferEmail', 'objektAdresse', 'status', 'createdAt', 'pdf'];
   dataSource = new MatTableDataSource<MaklerVertrag>([]);
   sentTableOpen = false;

   maklerSignature:    string | null = null;
   verkaeuferSignature: string | null = null;

  @ViewChildren(SignaturePadComponent) signaturePads!: QueryList<SignaturePadComponent>;
  @ViewChild(MatSort)      set sort(s: MatSort)           { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  form = this.fb.group({
    // Verkäufer
    verkaeuferNameFirma:     [''],
    verkaeuferEmail:         ['', [Validators.required, Validators.email]],
    verkaeuferTelefon:       [''],
    verkaeuferGeburtsdatum:  [''],
    verkaeuferStrasse:       [''],
    verkaeuferHausnummer:    [''],
    verkaeuferPlz:           [''],
    verkaeuferOrt:           [''],
    // Legitimation
    legitdokPersonalausweis: [false],
    legitdokReisepass:       [false],
    verkaeuferAusweisnummer: [''],
    // Objekt Details
    objektArt:               [''],
    objektAdresse:           [''],
    objektGrundbuchFlurstuck:[''],
    objektVerkaufspreis:     [''],
    // Vertrag
    vertragsartAlleinauftrag:[false],
    vertragBeginn:           [''],
    vertragEnde:             [''],
    // Widerruf
    widerrufBestaetigung:    [false],
    widerrufSofortbeginn:    [false],
    // Sonstiges
    sonstigeVereinbarungen:  [''],
    ortDatum:                [''],
  });

  get sendLabel(): string {
    if (!this.maklerSignature) return 'Maklervertrag versenden';
    if (!this.verkaeuferSignature) return 'Ohne Verkäufer-Unterschrift versenden';
    return 'Maklervertrag versenden';
  }

  get canSend(): boolean {
    return this.form.valid && !!this.maklerSignature;
  }

   ngOnInit(): void {
     this.loadVertraege();
     this.sentTableOpen = localStorage.getItem('vertraege_sentTableOpen') === 'true';
   }

  ngOnDestroy(): void {}

  loadVertraege(): void {
    this.api.getVertraege().subscribe({
      next: v => {
        this.dataSource.data = [...v].sort((a, b) => {
          const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return bDate - aDate;
        });
      }
    });
  }

  onMaklerSignature(sig: string | null):    void { this.maklerSignature    = sig; }
  onVerkaeuferSignature(sig: string | null): void { this.verkaeuferSignature = sig; }

  openPdf(id: number): void {
    this.api.downloadVertragPdf(id).subscribe(blob => {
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
    payload['maklerSignatureBase64']    = this.maklerSignature;
    payload['verkaeuferSignatureBase64'] = this.verkaeuferSignature;

    this.api.sendVertrag(payload).subscribe({
      next: (res) => {
        this.sending = false;
        const statusMsg = this.statusLabel(res.status ?? '');
        this.snack.open(
          `Maklervertrag an ${res.verkaeuferEmail} versendet. Status: ${statusMsg}`,
          'OK', { duration: 6000, panelClass: ['snack-success'] }
        );
        this.form.reset({ legitdokPersonalausweis: false, legitdokReisepass: false,
                          vertragsartAlleinauftrag: false,
                          widerrufBestaetigung: false, widerrufSofortbeginn: false });
        this.maklerSignature     = null;
        this.verkaeuferSignature  = null;
        this.signaturePads.forEach(pad => pad.reset());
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
     const map: Record<string, string> = {
       SENT_MAKLER_SIGNED: 'Versendet (Makler unterschrieben)',
       SENT_FULLY_SIGNED:  'Versendet (vollständig unterschrieben)',
       EMAIL_FAILED:       'PDF gespeichert – E-Mail fehlgeschlagen',
     };
     return map[status] ?? status;
   }

   toggleSentTable(): void {
     this.sentTableOpen = !this.sentTableOpen;
     localStorage.setItem('vertraege_sentTableOpen', String(this.sentTableOpen));
   }
 }
