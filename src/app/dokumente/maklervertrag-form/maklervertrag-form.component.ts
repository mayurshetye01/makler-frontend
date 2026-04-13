import { Component, EventEmitter, Output, ViewChildren, QueryList } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SignaturePadComponent } from '../../shared/signature-pad/signature-pad.component';

@Component({
  selector: 'app-maklervertrag-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule,
    SignaturePadComponent
  ],
  template: `
    <form [formGroup]="form">

      <!-- Verkäufer -->
      <p class="section-title">Verkäufer (Auftraggeber)</p>
      <div class="g2">
        <div class="field">
          <label>Vor/Zuname bzw. Firma</label>
          <input type="text" formControlName="verkaeuferNameFirma" placeholder="Max Mustermann">
        </div>
        <div class="field">
          <label>E-Mail des Verkäufers <span class="req">*</span></label>
          <input type="email" formControlName="verkaeuferEmail" placeholder="verkäufer@beispiel.de">
          <span class="field-error" *ngIf="form.get('verkaeuferEmail')!.hasError('required') && form.get('verkaeuferEmail')!.touched">Pflichtfeld</span>
          <span class="field-error" *ngIf="form.get('verkaeuferEmail')!.hasError('email') && form.get('verkaeuferEmail')!.touched">Ungültige E-Mail</span>
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Telefon</label>
          <input type="tel" formControlName="verkaeuferTelefon" placeholder="+49 89 123456">
        </div>
        <div class="field">
          <label>Geburtsdatum / -ort</label>
          <input type="text" formControlName="verkaeuferGeburtsdatum" placeholder="01.01.1970, München">
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Straße</label>
          <input type="text" formControlName="verkaeuferStrasse" placeholder="Musterstraße">
        </div>
        <div class="field">
          <label>Hausnummer</label>
          <input type="text" formControlName="verkaeuferHausnummer" placeholder="12a">
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>PLZ</label>
          <input type="text" formControlName="verkaeuferPlz" placeholder="80000" maxlength="5">
        </div>
        <div class="field">
          <label>Ort</label>
          <input type="text" formControlName="verkaeuferOrt" placeholder="München">
        </div>
      </div>

      <!-- Legitimation -->
      <p class="section-title">Legitimation</p>
      <div class="g2">
        <div class="field">
          <label>Ausweisnummer</label>
          <input type="text" formControlName="verkaeuferAusweisnummer" placeholder="L01X00T47">
        </div>
        <div class="g2" style="align-items:center; margin-bottom:8px;">
          <label class="checkbox-label">
            <input type="checkbox" formControlName="legitdokPersonalausweis"> Personalausweis
          </label>
          <label class="checkbox-label">
            <input type="checkbox" formControlName="legitdokReisepass"> Reisepass
          </label>
        </div>
      </div>

      <!-- Objekt Details -->
      <p class="section-title">Objekt Details</p>
      <div class="g2">
        <div class="field">
          <label>Objektart</label>
          <input type="text" formControlName="objektArt" placeholder="z.B. Eigentumswohnung">
        </div>
        <div class="field">
          <label>Objektadresse</label>
          <input type="text" formControlName="objektAdresse" placeholder="Musterstraße 1, 80000 München">
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Grundbuch, Band, Blatt/Flur-Stück</label>
          <input type="text" formControlName="objektGrundbuchFlurstuck">
        </div>
        <div class="field">
          <label>Angestrebter Verkaufspreis (€)</label>
          <input type="text" formControlName="objektVerkaufspreis" placeholder="z.B. 350.000 €">
        </div>
      </div>

      <!-- Vertrag -->
      <p class="section-title">Vertrag</p>
      <div class="g2" style="margin-bottom:8px;">
        <div class="field">
          <label>Provision (%)</label>
          <input type="text" formControlName="provisionProzent" placeholder="z.B. 3,57">
        </div>
        <label class="checkbox-label">
          <input type="checkbox" formControlName="vertragsartAlleinauftrag"> Alleinauftrag
        </label>
      </div>
      <div class="g2">
        <div class="field">
          <label>Vertragsbeginn</label>
          <input type="date" formControlName="vertragBeginn">
        </div>
        <div class="field">
          <label>Vertragsende</label>
          <input type="date" formControlName="vertragEnde">
        </div>
      </div>

      <!-- Widerruf -->
      <p class="section-title">Widerruf</p>
      <div class="g2" style="align-items:center; margin-bottom:16px;">
        <label class="checkbox-label">
          <input type="checkbox" formControlName="widerrufBestaetigung"> Widerruf bestätigt
        </label>
        <label class="checkbox-label">
          <input type="checkbox" formControlName="widerrufSofortbeginn"> Sofortbeginn der Leistung
        </label>
      </div>

      <!-- Sonstiges -->
      <p class="section-title">Sonstiges</p>
      <div class="g1">
        <div class="field">
          <label>Sonstige Vereinbarungen</label>
          <textarea formControlName="sonstigeVereinbarungen" rows="3" placeholder="Weitere Vereinbarungen…"></textarea>
        </div>
        <div class="field">
          <label>Ort, Datum</label>
          <input type="text" formControlName="ortDatum" placeholder="München, 23.03.2026">
        </div>
      </div>

      <!-- Unterschriften -->
      <p class="section-title">Unterschriften</p>
      <div class="g2" style="margin-bottom:16px;">
        <app-signature-pad label="Unterschrift Makler" [required]="true"
          (signatureChange)="onMaklerSignature($event)">
        </app-signature-pad>
        <app-signature-pad label="Unterschrift Verkäufer" [required]="false"
          (signatureChange)="onVerkaeuferSignature($event)">
        </app-signature-pad>
      </div>
      <p class="sig-hint" *ngIf="!maklerSignature">
        * Makler-Unterschrift ist erforderlich, um zu versenden.
      </p>
    </form>
  `,
  styleUrls: ['../../shared/form-styles.scss']
})
export class MaklervertragFormComponent {
  @Output() formDataChange = new EventEmitter<any>();

  form: FormGroup;
  maklerSignature: string | null = null;
  verkaeuferSignature: string | null = null;

  @ViewChildren(SignaturePadComponent) signaturePads!: QueryList<SignaturePadComponent>;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      verkaeuferNameFirma:      [''],
      verkaeuferEmail:          ['', [Validators.required, Validators.email]],
      verkaeuferTelefon:        [''],
      verkaeuferGeburtsdatum:   [''],
      verkaeuferStrasse:        [''],
      verkaeuferHausnummer:     [''],
      verkaeuferPlz:            [''],
      verkaeuferOrt:            [''],
      legitdokPersonalausweis:  [false],
      legitdokReisepass:        [false],
      verkaeuferAusweisnummer:  [''],
      objektArt:                [''],
      objektAdresse:            [''],
      objektGrundbuchFlurstuck: [''],
      objektVerkaufspreis:      [''],
      vertragsartAlleinauftrag: [false],
      vertragBeginn:            [''],
      vertragEnde:              [''],
      provisionProzent:         [''],
      widerrufBestaetigung:     [false],
      widerrufSofortbeginn:     [false],
      sonstigeVereinbarungen:   [''],
      ortDatum:                 [''],
    });
  }

  onMaklerSignature(sig: string | null): void    { this.maklerSignature    = sig; this.emitFormData(); }
  onVerkaeuferSignature(sig: string | null): void { this.verkaeuferSignature = sig; this.emitFormData(); }

  emitFormData(): void {
    const raw = this.form.getRawValue();
    const payload: any = {};
    for (const [k, v] of Object.entries(raw)) { payload[k] = v === '' ? null : v; }
    payload['maklerSignatureBase64']     = this.maklerSignature;
    payload['verkaeuferSignatureBase64'] = this.verkaeuferSignature;
    this.formDataChange.emit(payload);
  }

  reset(): void {
    this.form.reset({ legitdokPersonalausweis: false, legitdokReisepass: false,
                      vertragsartAlleinauftrag: false,
                      widerrufBestaetigung: false, widerrufSofortbeginn: false });
    this.maklerSignature    = null;
    this.verkaeuferSignature = null;
    this.signaturePads.forEach(p => p.reset());
  }

  get canSubmit(): boolean { return this.form.valid && !!this.maklerSignature; }
}

