import { Component, EventEmitter, Output, ViewChildren, QueryList } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { SignaturePadComponent } from '../../shared/signature-pad/signature-pad.component';

@Component({
  selector: 'app-kaufabsichtserklaerung-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatIconModule,
    SignaturePadComponent
  ],
  template: `
    <form [formGroup]="form">
      <!-- Objekt / Immobilie -->
      <p class="section-title">Immobilie</p>
      <div class="g2">
        <div class="field">
          <label>Straße</label>
          <input type="text" formControlName="immobilieStrasse" placeholder="Musterstraße">
        </div>
        <div class="field">
          <label>Hausnummer</label>
          <input type="text" formControlName="immobilieHausnummer" placeholder="12a">
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>PLZ</label>
          <input type="text" formControlName="immobiliePlz" placeholder="80000" maxlength="5">
        </div>
        <div class="field">
          <label>Ort</label>
          <input type="text" formControlName="immobilieOrt" placeholder="München">
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Kaufpreis (€)</label>
          <div class="prefix-wrap">
            <span class="prefix">€</span>
            <input type="number" min="0" step="1000" formControlName="kaufpreis" placeholder="0">
          </div>
        </div>
      </div>

      <!-- Kaufinteressent -->
      <p class="section-title">Kaufinteressent</p>
      <div class="g2">
        <div class="field">
          <label>Name des Käufers <span class="req">*</span></label>
          <input type="text" formControlName="buyerName" placeholder="Vor- und Nachname">
          <span class="field-error" *ngIf="form.get('buyerName')!.invalid && form.get('buyerName')!.touched">Pflichtfeld</span>
        </div>
        <div class="field">
          <label>E-Mail des Käufers <span class="req">*</span></label>
          <input type="email" formControlName="buyerEmail" placeholder="käufer@beispiel.de">
          <span class="field-error" *ngIf="form.get('buyerEmail')!.hasError('required') && form.get('buyerEmail')!.touched">Pflichtfeld</span>
          <span class="field-error" *ngIf="form.get('buyerEmail')!.hasError('email') && form.get('buyerEmail')!.touched">Ungültige E-Mail</span>
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Straße</label>
          <input type="text" formControlName="buyerStrasse" placeholder="Musterstraße">
        </div>
        <div class="field">
          <label>Hausnummer</label>
          <input type="text" formControlName="buyerHausnummer" placeholder="12a">
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>PLZ</label>
          <input type="text" formControlName="buyerPlz" placeholder="80000" maxlength="5">
        </div>
        <div class="field">
          <label>Ort</label>
          <input type="text" formControlName="buyerOrt" placeholder="München">
        </div>
      </div>

      <!-- Reservierungsgebühr -->
      <p class="section-title">Reservierungsgebühr</p>
      <div class="g2">
        <div class="field">
          <label>Betrag (€)</label>
          <div class="prefix-wrap">
            <span class="prefix">€</span>
            <input type="number" min="0" step="100" formControlName="reservierungsgebuehr" placeholder="0">
          </div>
        </div>
        <div class="field">
          <label>Betrag in Worten</label>
          <input type="text" formControlName="gebuehrInWorten" placeholder="z.B. Fünftausend Euro">
        </div>
      </div>
      <div class="field" style="margin-bottom:8px;">
        <label>Zahlungsart</label>
        <div class="zahlungsart-group">
          <button type="button" class="zahlungsart-btn"
            [class.active]="form.get('zahlungsart')!.value === 'Überweisung'"
            (click)="form.get('zahlungsart')!.setValue('Überweisung')">
            Überweisung
          </button>
          <button type="button" class="zahlungsart-btn"
            [class.active]="form.get('zahlungsart')!.value === 'Barzahlung'"
            (click)="form.get('zahlungsart')!.setValue('Barzahlung')">
            Barzahlung
          </button>
        </div>
      </div>

      <!-- Reservierungsdauer -->
      <p class="section-title">Reservierungsdauer</p>
      <div class="g2" style="margin-bottom:16px;">
        <div class="field">
          <label>Reservierung von</label>
          <input type="date" formControlName="reservierungVon">
        </div>
        <div class="field">
          <label>Reservierung bis</label>
          <input type="date" formControlName="reservierungBis">
        </div>
      </div>

      <!-- Unterschriften -->
      <p class="section-title">Unterschriften</p>
      <div class="g2" style="margin-bottom:16px;">
        <app-signature-pad
          label="Unterschrift Makler"
          [required]="true"
          (signatureChange)="onMaklerSignature($event)">
        </app-signature-pad>
        <app-signature-pad
          label="Unterschrift Käufer"
          [required]="false"
          (signatureChange)="onKaeuferSignature($event)">
        </app-signature-pad>
      </div>
      <p class="sig-hint" *ngIf="!maklerSignature">
        * Makler-Unterschrift ist erforderlich, um zu versenden.
      </p>
    </form>
  `,
  styleUrls: ['./kaufabsichtserklaerung-form.component.scss']
})
export class KaufabsichtserklaerungFormComponent {
  @Output() formDataChange = new EventEmitter<any>();

  form: FormGroup;
  maklerSignature: string | null = null;
  kaeuferSignature: string | null = null;

  @ViewChildren(SignaturePadComponent) signaturePads!: QueryList<SignaturePadComponent>;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      immobilieStrasse:     [''],
      immobilieHausnummer:  [''],
      immobiliePlz:         [''],
      immobilieOrt:         [''],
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
  }

  onMaklerSignature(sig: string | null): void {
    this.maklerSignature = sig;
    this.emitFormData();
  }

  onKaeuferSignature(sig: string | null): void {
    this.kaeuferSignature = sig;
    this.emitFormData();
  }

  emitFormData(): void {
    const raw = this.form.getRawValue();
    const payload: any = {};
    for (const [k, v] of Object.entries(raw)) {
      payload[k] = v === '' ? null : v;
    }
    payload['maklerSignatureBase64'] = this.maklerSignature;
    payload['kaeuferSignatureBase64'] = this.kaeuferSignature;
    this.formDataChange.emit(payload);
  }

  reset(): void {
    this.form.reset({ zahlungsart: 'Überweisung' });
    this.maklerSignature = null;
    this.kaeuferSignature = null;
    this.signaturePads.forEach(pad => pad.reset());
  }

  get canSubmit(): boolean {
    return this.form.valid && !!this.maklerSignature;
  }
}

