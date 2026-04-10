import { Component, OnInit, inject, ViewChild, ViewChildren, QueryList } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { ApiService } from '../core/api.service';
import { Property } from '../models/property.model';
import { MaklerVertrag } from '../models/makler-vertrag.model';
import { Kaufabsichtserklaerung } from '../models/kaufabsichtserklaerung.model';
import { Ubergabeprotokoll } from '../models/ubergabeprotokoll.model';
import { MaklervertragFormComponent } from './maklervertrag-form/maklervertrag-form.component';
import { KaufabsichtserklaerungFormComponent } from './kaufabsichtserklaerung-form/kaufabsichtserklaerung-form.component';
import { UbergabeprotokollFormComponent } from './ubergabeprotokoll-form/ubergabeprotokoll-form.component';
import { SignaturePadComponent } from '../shared/signature-pad/signature-pad.component';

@Component({
  selector: 'app-dokumente',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule, MatButtonModule, MatTableModule, MatSortModule, MatPaginatorModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatIconModule, MatTooltipModule, MatTabsModule,
    MaklervertragFormComponent,
    KaufabsichtserklaerungFormComponent,
    UbergabeprotokollFormComponent
  ],
  templateUrl: './dokumente.component.html',
  styleUrl: './dokumente.component.scss'
})
export class DokumenteComponent implements OnInit {
  private api    = inject(ApiService);
  private snack  = inject(MatSnackBar);

  properties: Property[] = [];
  sending    = false;
  activeTab  = 0;
  currentFormData: any = {};

  // ── Per-type data sources ─────────────────────────────────────────────
  mvDataSource  = new MatTableDataSource<MaklerVertrag>([]);
  kaDataSource  = new MatTableDataSource<Kaufabsichtserklaerung>([]);
  upDataSource  = new MatTableDataSource<Ubergabeprotokoll>([]);

  mvSentOpen = false;
  kaSentOpen = false;
  upSentOpen = false;

  mvColumns = ['id', 'verkaeuferNameFirma', 'verkaeuferEmail', 'objektAdresse', 'status', 'createdAt', 'pdf'];
  kaColumns = ['id', 'buyerName', 'buyerEmail', 'propertyAddress', 'status', 'createdAt', 'pdf'];
  upColumns = ['id', 'uebergeberName', 'recipientEmail', 'propertyAddress', 'status', 'createdAt', 'pdf'];

  @ViewChild('mvSort') set mvSort(s: MatSort) { this.mvDataSource.sort = s; }
  @ViewChild('kaSort') set kaSort(s: MatSort) { this.kaDataSource.sort = s; }
  @ViewChild('upSort') set upSort(s: MatSort) { this.upDataSource.sort = s; }
  @ViewChild('mvPaginator') set mvPaginator(p: MatPaginator) { this.mvDataSource.paginator = p; }
  @ViewChild('kaPaginator') set kaPaginator(p: MatPaginator) { this.kaDataSource.paginator = p; }
  @ViewChild('upPaginator') set upPaginator(p: MatPaginator) { this.upDataSource.paginator = p; }

  @ViewChild(MaklervertragFormComponent) mvForm!: MaklervertragFormComponent;
  @ViewChild(KaufabsichtserklaerungFormComponent) kaForm!: KaufabsichtserklaerungFormComponent;
  @ViewChild(UbergabeprotokollFormComponent) upForm!: UbergabeprotokollFormComponent;

  @ViewChildren(SignaturePadComponent) signaturePads!: QueryList<SignaturePadComponent>;

  ngOnInit(): void {
    this.api.getProperties().subscribe({ next: p => this.properties = p });
    this.loadAll();
  }

  loadAll(): void {
    this.api.getMaklervertraege().subscribe({ next: d => this.mvDataSource.data = this.sortByDate(d) });
    this.api.getKaufabsichtserklaerungen().subscribe({ next: d => this.kaDataSource.data = this.sortByDate(d) });
    this.api.getUbergabeprotokolle().subscribe({ next: d => this.upDataSource.data = this.sortByDate(d) });
  }

  private sortByDate(arr: any[]): any[] {
    return [...arr].sort((a, b) =>
      (b.createdAt ? new Date(b.createdAt).getTime() : 0) -
      (a.createdAt ? new Date(a.createdAt).getTime() : 0));
  }

   onTabChange(index: number): void { 
     this.activeTab = index; 
     this.currentFormData = {}; 
     // Notify all signature pads that a tab became visible
     setTimeout(() => {
       this.signaturePads.forEach(pad => pad.onTabVisible());
     }, 50);
   }
  onFormDataChange(data: any): void { this.currentFormData = data; }

  get canSend(): boolean {
    if (this.activeTab === 0) return !!this.currentFormData?.maklerSignatureBase64 && !!this.currentFormData?.verkaeuferEmail;
    if (this.activeTab === 1) return !!this.currentFormData?.maklerSignatureBase64 && !!this.currentFormData?.propertyId;
    if (this.activeTab === 2) return !!this.currentFormData?.uebergeberSignatureBase64 && !!this.currentFormData?.uebernehmERSignatureBase64 && !!this.currentFormData?.propertyId && !!this.currentFormData?.recipientEmail;
    return false;
  }

  get sendLabel(): string {
    const hasBothSignatures = (maklerSig: boolean, otherSig: boolean) => maklerSig && otherSig;
    const hasMaklerOnly = (maklerSig: boolean, otherSig: boolean) => maklerSig && !otherSig;

    if (this.activeTab === 0) { // Maklervertrag
      const maklerSig = !!this.currentFormData?.maklerSignatureBase64;
      const verkaeuferSig = !!this.currentFormData?.verkaeuferSignatureBase64;
      if (hasBothSignatures(maklerSig, verkaeuferSig)) return 'Maklervertrag versenden (vollständig)';
      if (hasMaklerOnly(maklerSig, verkaeuferSig)) return 'Maklervertrag versenden (Makler)';
      return 'Maklervertrag versenden';
    }
    if (this.activeTab === 1) { // Kaufabsichtserklaerung
      const maklerSig = !!this.currentFormData?.maklerSignatureBase64;
      const kaeuferSig = !!this.currentFormData?.kaeuferSignatureBase64;
      if (hasBothSignatures(maklerSig, kaeuferSig)) return 'Kaufabsichtserklärung versenden (vollständig)';
      if (hasMaklerOnly(maklerSig, kaeuferSig)) return 'Kaufabsichtserklärung versenden (Makler)';
      return 'Kaufabsichtserklärung versenden';
    }
    if (this.activeTab === 2) { // Ubergabeprotokoll
      const uebergeberSig = !!this.currentFormData?.uebergeberSignatureBase64;
      const uebernehmERSig = !!this.currentFormData?.uebernehmERSignatureBase64;
      if (hasBothSignatures(uebergeberSig, uebernehmERSig)) return 'Übergabeprotokoll versenden (vollständig)';
      if (uebergeberSig || uebernehmERSig) return 'Übergabeprotokoll versenden (teilweise)';
      return 'Übergabeprotokoll versenden';
    }
    return 'Dokument versenden';
  }

  send(): void {
    if (!this.canSend || this.sending) return;
    this.sending = true;
    if (this.activeTab === 0) {
      this.api.sendMaklervertrag(this.currentFormData).subscribe({
        next: res => this.onSuccess(`Maklervertrag an ${res.verkaeuferEmail} versendet`, res.status),
        error: err => this.onError(err)
      });
    } else if (this.activeTab === 1) {
      this.api.sendKaufabsichtserklaerung(this.currentFormData).subscribe({
        next: res => this.onSuccess(`Kaufabsichtserklärung an ${res.buyerEmail} versendet`, res.status),
        error: err => this.onError(err)
      });
    } else if (this.activeTab === 2) {
      this.api.sendUbergabeprotokoll(this.currentFormData).subscribe({
        next: res => this.onSuccess(`Übergabeprotokoll an ${res.recipientEmail} versendet`, res.status),
        error: err => this.onError(err)
      });
    }
  }

   private onSuccess(msg: string, status?: string): void {
     this.sending = false;
     this.snack.open(`${msg}. Status: ${this.statusLabel(status ?? '')}`, 'OK', { duration: 6000, panelClass: ['snack-success'] });
     this.currentFormData = {};
     // Reset the active form
     if (this.activeTab === 0 && this.mvForm) {
       this.mvForm.reset();
     } else if (this.activeTab === 1 && this.kaForm) {
       this.kaForm.reset();
     } else if (this.activeTab === 2 && this.upForm) {
       this.upForm.reset();
     }
     this.loadAll();
   }

  private onError(err: any): void {
    this.sending = false;
    const msg = err?.error?.message ?? err?.error ?? err?.message ?? 'Unbekannter Fehler';
    this.snack.open(`Fehler: ${msg}`, 'OK', { duration: 8000, panelClass: ['snack-error'] });
  }

  openPdf(id: number, type: 'mv' | 'ka' | 'up'): void {
    const obs = type === 'mv' ? this.api.downloadMaklervertragPdf(id)
              : type === 'ka' ? this.api.downloadKaufabsichtserklaerungPdf(id)
              : this.api.downloadUbergabeprotokollPdf(id);
    obs.subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => window.URL.revokeObjectURL(url), 10000);
    });
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      SENT_MAKLER_SIGNED: 'Versendet (teilweise unterschrieben)',
      SENT_FULLY_SIGNED:  'Versendet (vollständig unterschrieben)',
      EMAIL_FAILED:       'PDF gespeichert – E-Mail fehlgeschlagen',
    };
    return map[status] ?? status;
  }
}
