import { Component, EventEmitter, Input, Output, ViewChildren, QueryList } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { Property } from '../../models/property.model';
import { SignaturePadComponent } from '../../shared/signature-pad/signature-pad.component';

@Component({
  selector: 'app-ubergabeprotokoll-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule,
    SignaturePadComponent
  ],
  template: `
    <form [formGroup]="form">
      <!-- Objekt -->
      <p class="section-title">Objekt</p>
      <div class="g2">
        <div class="field">
          <label>Objekt auswählen <span class="req">*</span></label>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-select formControlName="propertyId" placeholder="Objekt wählen…">
              <mat-option *ngFor="let p of properties" [value]="p.id">
                {{ p.adresseobjekt }}{{ p.objektart ? ' (' + p.objektart + ')' : '' }}
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>
        <div class="field">
          <label>E-Mail Empfänger <span class="req">*</span></label>
          <input type="email" formControlName="recipientEmail" placeholder="empfaenger@beispiel.de">
          <span class="field-error" *ngIf="form.get('recipientEmail')!.hasError('required') && form.get('recipientEmail')!.touched">Pflichtfeld</span>
          <span class="field-error" *ngIf="form.get('recipientEmail')!.hasError('email') && form.get('recipientEmail')!.touched">Ungültige E-Mail</span>
        </div>
      </div>
      <div class="g1">
        <div class="field">
          <label>Immobilie Adresse</label>
          <input type="text" formControlName="immobilienAdresse" placeholder="Straße 123, PLZ Ort">
        </div>
      </div>
      <div class="g1">
        <div class="field">
          <label>Datum und Ortstermin</label>
          <input type="text" formControlName="datumOrtstermin" placeholder="z.B. 15.04.2026, 10:00 Uhr">
        </div>
      </div>

      <!-- Beteiligte -->
      <p class="section-title">Beteiligte Personen</p>
      <div class="g2">
        <div class="field">
          <label>Übergeber Name</label>
          <input type="text" formControlName="uebergeberName" placeholder="Name">
        </div>
        <div class="field">
          <label>Verkäufer Name</label>
          <input type="text" formControlName="verkaeuferName" placeholder="Name">
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Käufer Name</label>
          <input type="text" formControlName="kaeuferName" placeholder="Name">
        </div>
        <div class="field">
          <label>Vertreter Name</label>
          <input type="text" formControlName="vertreterName" placeholder="Name">
        </div>
      </div>
      <div class="g1">
        <div class="field">
          <label>Zeugen</label>
          <input type="text" formControlName="zeugen" placeholder="Zeugen (optional)">
        </div>
      </div>

      <!-- Zustand -->
      <p class="section-title">Zustand der Immobilie</p>
      <div class="checkbox-group">
        <mat-checkbox formControlName="zustandVertraglichOk" color="primary">Zustand vertraglich OK</mat-checkbox>
        <mat-checkbox formControlName="zustandBeanstandung" color="primary">Beanstandungen vorhanden</mat-checkbox>
      </div>
      <div class="g1" *ngIf="form.get('zustandBeanstandung')!.value">
        <div class="field">
          <label>Beanstandung Text</label>
          <textarea formControlName="beanstandungText" placeholder="Beschreibung der Beanstandungen" rows="3"></textarea>
        </div>
      </div>

      <!-- Schlüssel -->
      <p class="section-title">Schlüssel</p>
      <div class="g1">
        <div class="field">
          <label>Schlüssel verbleibt bei</label>
          <input type="text" formControlName="schlusselVerbleibtBei" placeholder="Name/Ort">
        </div>
      </div>
       <div class="checkbox-group">
         <mat-checkbox formControlName="schlusselKeineWeiteren" color="primary">Keine weiteren Schlüssel</mat-checkbox>
         <mat-checkbox formControlName="schlusselKaufpreisBezahlt" color="primary">Schlüssel bei Kaufpreis bezahlt</mat-checkbox>
         <mat-checkbox formControlName="schlusselKaufpreisNichtBezahlt" color="primary">Schlüssel bei Kaufpreis nicht bezahlt</mat-checkbox>
         <mat-checkbox formControlName="schlusselVerbleibVereinbart" color="primary">Verbleib vereinbart</mat-checkbox>
       </div>

       <!-- Ausführung -->
       <p class="section-title">Ausführung</p>
       <div class="checkbox-group">
         <mat-checkbox formControlName="imNamenDesEigentuemers" color="primary">Im Namen des Eigentümers</mat-checkbox>
         <mat-checkbox formControlName="anDenKaeufer" color="primary">An den Käufer</mat-checkbox>
         <mat-checkbox formControlName="inVertretung" color="primary">In Vertretung</mat-checkbox>
       </div>

      <!-- Finanzielles -->
      <p class="section-title">Finanzielle Details</p>
      <div class="g2">
        <div class="field">
          <label>Vorausvergütete Kosten (€)</label>
          <div class="prefix-wrap">
            <span class="prefix">€</span>
            <input type="number" min="0" step="100" formControlName="vorausverguteteKostenBetrag" placeholder="0">
          </div>
        </div>
        <div class="field">
          <label>IBAN Verkäufer</label>
          <input type="text" formControlName="ibanVerkaeufer" placeholder="DE...">
        </div>
      </div>

      <!-- Zähler -->
      <p class="section-title">Zählerstände</p>
      <div class="g2">
        <div class="field"><label>Gas Zählernummer</label><input type="text" formControlName="gasZahlernummer" placeholder="Nummer"></div>
        <div class="field"><label>Gas Zählerstand</label><input type="text" formControlName="gasZahlerstand" placeholder="Stand"></div>
      </div>
      <div class="g2">
        <div class="field"><label>Wasser Zählernummer</label><input type="text" formControlName="wasserZahlernummer" placeholder="Nummer"></div>
        <div class="field"><label>Wasser Zählerstand</label><input type="text" formControlName="wasserZahlerstand" placeholder="Stand"></div>
      </div>
      <div class="g2">
        <div class="field"><label>Strom Zählernummer</label><input type="text" formControlName="stromZahlernummer" placeholder="Nummer"></div>
        <div class="field"><label>Strom Zählerstand</label><input type="text" formControlName="stromZahlerstand" placeholder="Stand"></div>
      </div>
      <div class="g2">
        <div class="field"><label>Vierter Zähler Nummer</label><input type="text" formControlName="vierterZahlerZahlernummer" placeholder="Nummer"></div>
        <div class="field"><label>Vierter Zähler Stand</label><input type="text" formControlName="vierterZahlerZahlerstand" placeholder="Stand"></div>
      </div>

      <!-- Unterschriften -->
      <p class="section-title">Unterschriften</p>
      <div class="g2" style="margin-bottom:16px;">
        <app-signature-pad label="Unterschrift Übergeber" [required]="true"
          (signatureChange)="onUebergeberSignature($event)">
        </app-signature-pad>
        <app-signature-pad label="Unterschrift Übernehmer" [required]="true"
          (signatureChange)="onUebernehmERSignature($event)">
        </app-signature-pad>
      </div>
      <p class="sig-hint" *ngIf="!uebergeberSignature || !uebernehmERSignature">
        * Beide Unterschriften sind erforderlich, um zu versenden.
      </p>
    </form>
  `,
  styleUrls: ['./ubergabeprotokoll-form.component.scss']
})
export class UbergabeprotokollFormComponent {
  @Input() properties: Property[] = [];
  @Output() formDataChange = new EventEmitter<any>();

  form: FormGroup;
  uebergeberSignature: string | null = null;
  uebernehmERSignature: string | null = null;

  @ViewChildren(SignaturePadComponent) signaturePads!: QueryList<SignaturePadComponent>;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      propertyId:                    [null as number | null, Validators.required],
      recipientEmail:                ['', [Validators.required, Validators.email]],
      immobilienAdresse:             [''],
      datumOrtstermin:               [''],
      uebergeberName:                [''],
      verkaeuferName:                [''],
      kaeuferName:                   [''],
      vertreterName:                 [''],
      zeugen:                        [''],
      beanstandungText:              [''],
      schlusselVerbleibtBei:         [''],
       schlusselKeineWeiteren:        [false],
       schlusselKaufpreisBezahlt:     [false],
       schlusselKaufpreisNichtBezahlt:[false],
       schlusselVerbleibVereinbart:   [false],
       zustandVertraglichOk:          [false],
       zustandBeanstandung:           [false],
       imNamenDesEigentuemers:        [false],
       anDenKaeufer:                  [false],
       inVertretung:                  [false],
      vorausverguteteKostenBetrag:   [null as number | null],
      ibanVerkaeufer:                [''],
      gasZahlernummer:               [''],
      gasZahlerstand:                [''],
      wasserZahlernummer:            [''],
      wasserZahlerstand:             [''],
      stromZahlernummer:             [''],
      stromZahlerstand:              [''],
      vierterZahlerZahlernummer:     [''],
      vierterZahlerZahlerstand:      ['']
    });
  }

  onUebergeberSignature(sig: string | null): void { this.uebergeberSignature = sig; this.emitFormData(); }
  onUebernehmERSignature(sig: string | null): void { this.uebernehmERSignature = sig; this.emitFormData(); }

  emitFormData(): void {
    const raw = this.form.getRawValue();
    const payload: any = {};
    for (const [k, v] of Object.entries(raw)) { payload[k] = v === '' ? null : v; }
    payload['uebergeberSignatureBase64']  = this.uebergeberSignature;
    payload['uebernehmERSignatureBase64'] = this.uebernehmERSignature;
    this.formDataChange.emit(payload);
  }

  reset(): void {
    this.form.reset();
    this.uebergeberSignature  = null;
    this.uebernehmERSignature = null;
    this.signaturePads.forEach(pad => pad.reset());
  }

  get canSubmit(): boolean {
    return !!this.uebergeberSignature && !!this.uebernehmERSignature
        && !!this.form.get('propertyId')?.value
        && !!this.form.get('recipientEmail')?.valid;
  }
}
