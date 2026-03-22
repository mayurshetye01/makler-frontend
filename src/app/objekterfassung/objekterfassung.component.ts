import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { trigger, transition, style, animate } from '@angular/animations';
import { ApiService } from '../core/api.service';
import { Property } from '../models/property.model';
import { StepDef, ReviewSection } from '../shared/step-form.types';
import { StepFormShellComponent, ReviewBlockComponent, AsFormGroupPipe } from '../shared/step-form-shell.component';
import { CollapsibleSectionComponent } from '../shared/collapsible-section.component';

export const STEPS: StepDef[] = [
  { key: 'basicInfo',   label: 'Basis',       icon: 'home' },
  { key: 'kontakt',     label: 'Kontakt',      icon: 'person' },
  { key: 'groessen',    label: 'Größen',       icon: 'straighten' },
  { key: 'preis',       label: 'Preis',        icon: 'euro' },
  { key: 'gebaude',     label: 'Gebäude',      icon: 'apartment' },
  { key: 'ausstattung', label: 'Ausstattung',  icon: 'star' },
  { key: 'lage',        label: 'Lage',         icon: 'place' },
  { key: 'review',      label: 'Übersicht',    icon: 'checklist' },
];


// ── Main component ──────────────────────────────────────────────────────────
@Component({
  selector: 'app-objekterfassung',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatSnackBarModule,
    MatCheckboxModule, MatProgressSpinnerModule,
    StepFormShellComponent, ReviewBlockComponent, AsFormGroupPipe,
    CollapsibleSectionComponent,
  ],
  animations: [
    trigger('stepAnim', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(12px)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, transform: 'translateY(-8px)' }))
      ])
    ])
  ],
  template: `
<div class="erfassung-wrap">

  <!-- Loading spinner (shown before shell when editing) -->
  <div *ngIf="loading" class="loading-overlay">
    <mat-spinner diameter="36"></mat-spinner>
  </div>

  <app-step-form-shell
    *ngIf="!loading"
    [steps]="steps"
    [currentStepIndex]="currentStepIndex"
    [completedSteps]="completedSteps"
    [busy]="saving"
    [finalLabel]="isEdit ? 'Speichern' : 'Anlegen'"
    finalIcon="check"
    (stepChange)="goToStep($event)"
    (back)="back()"
    (next)="next()">

    <!-- ── STEP 0: Basis ─────────────────────────────────────── -->
    <ng-container *ngIf="currentStepIndex === 0" [@stepAnim] [formGroup]="form.get('basicInfo')! | asFormGroup">
      <div class="g1">
        <div class="field">
          <label>Adresse des Objekts <span class="req">*</span></label>
          <input type="text" formControlName="adresseobjekt" placeholder="Musterstraße 1, 80000 München">
          <span class="field-error" *ngIf="form.get('basicInfo.adresseobjekt')?.invalid && form.get('basicInfo.adresseobjekt')?.touched">Pflichtfeld</span>
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Objektart</label>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-select formControlName="objektart" placeholder="Bitte wählen…">
              <mat-option *ngFor="let o of objektartOptions" [value]="o">{{ o }}</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
        <div class="field">
          <label>Nutzungsart</label>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-select formControlName="nutzungsart" placeholder="Bitte wählen…">
              <mat-option value="wohnen">Wohnen</mat-option>
              <mat-option value="gewerbe">Gewerbe</mat-option>
              <mat-option value="gemischt">Gemischt</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Termin</label>
          <input type="date" formControlName="termin">
        </div>
        <div class="field">
          <label>Immobilienberater</label>
          <input type="text" formControlName="immobilienberater">
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Herkunft</label>
          <input type="text" formControlName="herkunft">
        </div>
        <div class="field">
          <label>Verwaltung</label>
          <input type="text" formControlName="verwaltung">
        </div>
      </div>
      <app-collapsible-section label="Weitere Details">
        <div class="g2">
          <div class="field">
            <label>Bereits auf dem Markt angeboten?</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="wurdedieimmobilie" placeholder="Bitte wählen…">
                <mat-option value="ja">Ja</mat-option>
                <mat-option value="nein">Nein</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="field">
            <label>Energieausweis vorhanden?</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="liegtbereits" placeholder="Bitte wählen…">
                <mat-option value="ja">Ja</mat-option>
                <mat-option value="nein">Nein</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="field">
            <label>Denkmalschutz</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="denkmalschutz" placeholder="Bitte wählen…">
                <mat-option value="ja">Ja</mat-option>
                <mat-option value="nein">Nein</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="field">
            <label>Bezug möglich ab</label>
            <input type="date" formControlName="bezugmoglichab">
          </div>
        </div>
        <div class="g1">
          <div class="field">
            <label>Fototermin Absprache</label>
            <textarea formControlName="absprachemitihnen" rows="2" placeholder="In Absprache mit Ihnen bzw. dem Mieter werden wir Fotos aufnehmen"></textarea>
          </div>
        </div>
      </app-collapsible-section>
    </ng-container>

    <!-- ── STEP 1: Kontakt ───────────────────────────────────── -->
    <ng-container *ngIf="currentStepIndex === 1" [@stepAnim] [formGroup]="form.get('kontakt')! | asFormGroup">
      <div class="g2">
        <div class="field">
          <label>Name Eigentümer</label>
          <input type="text" formControlName="name1">
        </div>
        <div class="field">
          <label>Telefon</label>
          <input type="tel" formControlName="telefon1" placeholder="+49 89 123456">
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>E-Mail</label>
          <input type="email" formControlName="email" placeholder="eigentümer@beispiel.de">
        </div>
        <div class="field">
          <label>Anzahl Eigentümer</label>
          <input type="number" formControlName="eigentumers" min="1" step="1" placeholder="1">
        </div>
      </div>
    </ng-container>

    <!-- ── STEP 2: Größen ────────────────────────────────────── -->
    <ng-container *ngIf="currentStepIndex === 2" [@stepAnim] [formGroup]="form.get('groessen')! | asFormGroup">
      <div class="g2">
        <div class="field"><label>Wohnfläche (m²)</label><input type="number" formControlName="wohnflache" min="0"></div>
        <div class="field"><label>Anzahl Zimmer</label><input type="number" formControlName="anzahizimmer" min="0" step="0.5"></div>
      </div>
      <div class="g2">
        <div class="field"><label>Nutzfläche (m²)</label><input type="number" formControlName="nutzflache" min="0"></div>
        <div class="field"><label>Grundstücksgröße (m²)</label><input type="number" formControlName="grundstuckgrosse" min="0"></div>
      </div>
      <div class="g2">
        <div class="field"><label>Etage</label><input type="number" formControlName="etage" min="0"></div>
        <div class="field"><label>Etagenzahl gesamt</label><input type="number" formControlName="etagenzahigesamt" min="0"></div>
      </div>
      <div class="g1">
        <div class="field"><label>Anzahl Wohneinheiten</label><input type="number" formControlName="anzahiwohneinheiten" min="0"></div>
      </div>
      <app-collapsible-section label="Weitere Maße">
        <div class="g2">
          <div class="field"><label>Balkon Anzahl</label><input type="number" formControlName="balkonanzahl" min="0"></div>
          <div class="field"><label>Anzahl Badezimmer</label><input type="number" formControlName="anzahlbadezimmer" min="0"></div>
        </div>
        <div class="g1">
          <div class="field"><label>Wohneinheiten mtl.</label><input type="text" formControlName="wohneinheiten"></div>
        </div>
      </app-collapsible-section>
    </ng-container>

    <!-- ── STEP 3: Preis ─────────────────────────────────────── -->
    <ng-container *ngIf="currentStepIndex === 3" [@stepAnim] [formGroup]="form.get('preis')! | asFormGroup">
      <div class="g1">
        <div class="field">
          <label>Preisvorstellung des Eigentümers (€)</label>
          <div class="prefix-wrap"><span class="prefix">€</span><input type="number" formControlName="preisvorstellung" min="0" step="1000" placeholder="0"></div>
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Preis inkl. Stellplatz (€)</label>
          <div class="prefix-wrap"><span class="prefix">€</span><input type="number" formControlName="stellplatz" min="0" step="1000" placeholder="0"></div>
        </div>
        <div class="field">
          <label>Preis inkl. Einbauküche (€)</label>
          <div class="prefix-wrap"><span class="prefix">€</span><input type="number" formControlName="einbaukuche" min="0" step="1000" placeholder="0"></div>
        </div>
      </div>
    </ng-container>

    <!-- ── STEP 4: Gebäude ───────────────────────────────────── -->
    <ng-container *ngIf="currentStepIndex === 4" [@stepAnim] [formGroup]="form.get('gebaude')! | asFormGroup">
      <div class="g2">
        <div class="field">
          <label>Baujahr</label>
          <input type="number" formControlName="baujahr" placeholder="z.B. 1990" min="1800" max="2100">
        </div>
        <div class="field">
          <label>Bauweise</label>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-select formControlName="bauweise" placeholder="Bitte wählen…">
              <mat-option value="massiv">Massiv</mat-option>
              <mat-option value="fertighaus">Fertighaus</mat-option>
              <mat-option value="fachwerkbau">Fachwerkbau</mat-option>
              <mat-option value="holzbau">Holzbau</mat-option>
              <mat-option value="sonstiges">Sonstiges</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>
      <div class="g2">
        <div class="field">
          <label>Zustand</label>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-select formControlName="zustand" placeholder="Bitte wählen…">
              <mat-option value="erstbezug">Erstbezug</mat-option>
              <mat-option value="neuwertig">Neuwertig</mat-option>
              <mat-option value="gepflegt">Gepflegt</mat-option>
              <mat-option value="sanierungsbeduerftig">Sanierungsbedürftig</mat-option>
              <mat-option value="renovierungsbeduerftig">Renovierungsbedürftig</mat-option>
              <mat-option value="kernsaniert">Kernsaniert</mat-option>
              <mat-option value="teil_saniert">Teilsaniert</mat-option>
              <mat-option value="vollstaendig_renoviert">Vollständig renoviert</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
        <div class="field"><label>Außenfassade</label><input type="text" formControlName="aussenfassade"></div>
      </div>
      <div class="g2">
        <div class="field"><label>Wärmedämmung</label><input type="text" formControlName="warmedammung"></div>
        <div class="field"><label>Baustil</label><input type="text" formControlName="baustil"></div>
      </div>
      <app-collapsible-section label="Weitere Gebäudedaten">
        <div class="g2">
          <div class="field">
            <label>Keller</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="keller" placeholder="Bitte wählen…">
                <mat-option value="ja">Ja</mat-option>
                <mat-option value="nein">Nein</mat-option>
                <mat-option value="teilweise">Teilweise</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="field"><label>Elektrik Baujahr</label><input type="number" formControlName="elektrikausbaujahr"></div>
          <div class="field"><label>Fischalter</label><input type="text" formControlName="fischalter"></div>
          <div class="field">
            <label>Personenaufzug</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="personenuafzug" placeholder="Bitte wählen…">
                <mat-option value="ja">Ja</mat-option>
                <mat-option value="nein">Nein</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="field"><label>Garage</label><input type="text" formControlName="garage"></div>
          <div class="field"><label>Gemeinschaftliche Einrichtungen</label><input type="text" formControlName="gemeinschaftliche"></div>
        </div>
        <div class="g1">
          <div class="field">
            <label>Erbbaurecht</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="erbbaurecht" placeholder="Bitte wählen…">
                <mat-option value="ja">Ja</mat-option>
                <mat-option value="nein">Nein</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </div>
      </app-collapsible-section>
    </ng-container>

    <!-- ── STEP 5: Ausstattung ───────────────────────────────── -->
    <ng-container *ngIf="currentStepIndex === 5" [@stepAnim] [formGroup]="form.get('ausstattung')! | asFormGroup">
      <div class="g2">
        <div class="field">
          <label>Heizung</label>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-select formControlName="heizung" placeholder="Bitte wählen…">
              <mat-option value="zentralheizung">Zentralheizung</mat-option>
              <mat-option value="etagenheizung">Etagenheizung</mat-option>
              <mat-option value="fernwaerme">Fernwärme</mat-option>
              <mat-option value="fussbodenheizung">Fußbodenheizung</mat-option>
              <mat-option value="ofenheizung">Ofenheizung</mat-option>
              <mat-option value="sonstiges">Sonstiges</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
        <div class="field"><label>Befeuerung</label><input type="text" formControlName="befeuereng"></div>
      </div>
      <div class="g2">
        <div class="field"><label>Warmwasserversorgung</label><input type="text" formControlName="warmwasserversorgung"></div>
        <div class="field"><label>Boden</label><input type="text" formControlName="boden"></div>
      </div>
      <div class="g1">
        <div class="field"><label>Fenster</label><input type="text" formControlName="fenster"></div>
      </div>
      <app-collapsible-section label="Weitere Ausstattung">
        <div class="g2">
          <div class="field">
            <label>Bad mit Fenster</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="badmitfenster" placeholder="Bitte wählen…"><mat-option value="ja">Ja</mat-option><mat-option value="nein">Nein</mat-option></mat-select>
            </mat-form-field>
          </div>
          <div class="field"><label>WC</label><input type="text" formControlName="wc"></div>
          <div class="field"><label>Außenstellplatz</label><input type="text" formControlName="aussenstellplatz"></div>
          <div class="field"><label>Innentüren</label><input type="text" formControlName="innenturen"></div>
          <div class="field">
            <label>Küche mit Fenster</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="kuchemitfenster" placeholder="Bitte wählen…"><mat-option value="ja">Ja</mat-option><mat-option value="nein">Nein</mat-option></mat-select>
            </mat-form-field>
          </div>
          <div class="field">
            <label>Betreutes Wohnen</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="betreuteswohnen" placeholder="Bitte wählen…"><mat-option value="ja">Ja</mat-option><mat-option value="nein">Nein</mat-option></mat-select>
            </mat-form-field>
          </div>
          <div class="field">
            <label>Seniorengerechtes Wohnen</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="seniorengerechtes" placeholder="Bitte wählen…"><mat-option value="ja">Ja</mat-option><mat-option value="nein">Nein</mat-option></mat-select>
            </mat-form-field>
          </div>
          <div class="field">
            <label>Rollstuhlgerecht</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="rollstuhlgerecht" placeholder="Bitte wählen…"><mat-option value="ja">Ja</mat-option><mat-option value="nein">Nein</mat-option></mat-select>
            </mat-form-field>
          </div>
          <div class="field">
            <label>Kabelanschluss</label>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-select formControlName="kabelanschluss" placeholder="Bitte wählen…"><mat-option value="ja">Ja</mat-option><mat-option value="nein">Nein</mat-option></mat-select>
            </mat-form-field>
          </div>
          <div class="field"><label>Teilung</label><input type="text" formControlName="teilung"></div>
        </div>
      </app-collapsible-section>
    </ng-container>

    <!-- ── STEP 6: Lage ──────────────────────────────────────── -->
    <ng-container *ngIf="currentStepIndex === 6" [@stepAnim] [formGroup]="form.get('lage')! | asFormGroup">
      <div class="g1">
        <div class="field"><label>Lage</label><textarea formControlName="lage" rows="3"></textarea></div>
        <div class="field"><label>Infrastruktur</label><textarea formControlName="infrastruktur" rows="3"></textarea></div>
      </div>
      <div class="g2">
        <div class="field"><label>Verkehr</label><input type="text" formControlName="verkehr"></div>
        <div class="field"></div>
      </div>
      <div class="g2">
        <div class="field"><label>Autobahnauffahrt (km)</label><input type="number" formControlName="autobahnauffahrt" min="0"></div>
        <div class="field"><label>Haltestelle (m)</label><input type="number" formControlName="haltestelle" min="0"></div>
      </div>
    </ng-container>

    <!-- ── STEP 7: Übersicht ─────────────────────────────────── -->
    <ng-container *ngIf="currentStepIndex === 7">
      <app-review-block
        *ngFor="let section of reviewSections"
        [section]="section"
        [form]="form"
        (editStep)="goToStep($event)">
      </app-review-block>
    </ng-container>

  </app-step-form-shell>

  <div style="height: 24px;"></div>

</div><!-- erfassung-wrap -->
  `,
  styles: [`
    .erfassung-wrap {
      max-width: 720px;
      margin: 20px auto;
      padding: 0 16px 80px;
    }
    .loading-overlay {
      display: flex;
      justify-content: center;
      padding: 48px 0;
    }
    @media (max-width: 600px) {
      .erfassung-wrap { padding: 0 8px 80px; }
    }
  `]
})
export class ObjekterfassungComponent implements OnInit {
  private fb      = inject(FormBuilder);
  private api     = inject(ApiService);
  private router  = inject(Router);
  private route   = inject(ActivatedRoute);
  private snack   = inject(MatSnackBar);

  steps = STEPS;
  currentStepIndex = 0;
  completedSteps   = new Set<string>();
  loading          = false;
  saving           = false;
  isEdit           = false;
  propertyId: number | null = null;

  objektartOptions = [
    'Einfamilienhaus','Mehrfamilienhaus','Eigentumswohnung','Doppelhaushälfte',
    'Reihenhaus','Bungalow','Villa','Gewerbeobjekt','Grundstück','Sonstiges'
  ];

  form!: FormGroup;

  // ── Review section definitions ─────────────────────────────────────────────
  readonly reviewSections: ReviewSection[] = [
      {
        label: 'Basis', stepIndex: 0, group: 'basicInfo',
        fields: [
          { label: 'Adresse', key: 'adresseobjekt' },
          { label: 'Objektart', key: 'objektart' },
          { label: 'Termin', key: 'termin' },
          { label: 'Berater', key: 'immobilienberater' },
        ]
      },
      {
        label: 'Kontakt', stepIndex: 1, group: 'kontakt',
        fields: [
          { label: 'Name', key: 'name1' },
          { label: 'Telefon', key: 'telefon1' },
          { label: 'E-Mail', key: 'email' },
        ]
      },
      {
        label: 'Größen', stepIndex: 2, group: 'groessen',
        fields: [
          { label: 'Wohnfläche', key: 'wohnflache' },
          { label: 'Zimmer', key: 'anzahizimmer' },
          { label: 'Grundstück', key: 'grundstuckgrosse' },
        ]
      },
      {
        label: 'Preis', stepIndex: 3, group: 'preis',
        fields: [
          { label: 'Preisvorstellung', key: 'preisvorstellung' },
          { label: 'Preis inkl. Stellplatz', key: 'stellplatz' },
          { label: 'Preis inkl. Einbauküche', key: 'einbaukuche' },
        ]
      },
      {
        label: 'Gebäude', stepIndex: 4, group: 'gebaude',
        fields: [
          { label: 'Baujahr', key: 'baujahr' },
          { label: 'Bauweise', key: 'bauweise' },
          { label: 'Zustand', key: 'zustand' },
        ]
      },
      {
        label: 'Ausstattung', stepIndex: 5, group: 'ausstattung',
        fields: [
          { label: 'Heizung', key: 'heizung' },
          { label: 'Boden', key: 'boden' },
          { label: 'Fenster', key: 'fenster' },
        ]
      },
      {
        label: 'Lage', stepIndex: 6, group: 'lage',
        fields: [
          { label: 'Lage', key: 'lage' },
          { label: 'Infrastruktur', key: 'infrastruktur' },
          { label: 'Verkehr', key: 'verkehr' },
        ]
      }
    ];

  ngOnInit(): void {
    this.buildForm();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit    = true;
      this.propertyId = +idParam;
      this.loading   = true;
      this.api.getProperty(this.propertyId).subscribe({
        next: p => { this.patchForm(p); this.loading = false; },
        error: ()  => { this.loading = false; }
      });
    }
  }

  // ── Form builder ────────────────────────────────────────────────────────────
  private buildForm(): void {
    this.form = this.fb.group({
      basicInfo: this.fb.group({
        adresseobjekt:    ['', Validators.required],
        objektart:        [null],
        nutzungsart:      [null],
        termin:           [null],
        immobilienberater:[null],
        herkunft:         [null],
        verwaltung:       [null],
        wurdedieimmobilie:[null],
        liegtbereits:     [null],
        denkmalschutz:    [null],
        bezugmoglichab:   [null],
        absprachemitihnen:[null],
      }),
      kontakt: this.fb.group({
        name1:      [null],
        telefon1:   [null],
        email:      [null],
        eigentumers:[null],
      }),
      groessen: this.fb.group({
        wohnflache:         [null],
        anzahizimmer:       [null],
        nutzflache:         [null],
        grundstuckgrosse:   [null],
        etage:              [null],
        etagenzahigesamt:   [null],
        anzahiwohneinheiten:[null],
        balkonanzahl:       [null],
        anzahlbadezimmer:   [null],
        wohneinheiten:      [null],
      }),
      preis: this.fb.group({
        preisvorstellung: [null],
        stellplatz:       [null],
        einbaukuche:      [null],
      }),
      gebaude: this.fb.group({
        baujahr:           [null],
        bauweise:          [null],
        zustand:           [null],
        aussenfassade:     [null],
        warmedammung:      [null],
        baustil:           [null],
        keller:            [null],
        elektrikausbaujahr:[null],
        fischalter:        [null],
        personenuafzug:    [null],
        garage:            [null],
        gemeinschaftliche: [null],
        erbbaurecht:       [null],
      }),
      ausstattung: this.fb.group({
        heizung:            [null],
        befeuereng:         [null],
        warmwasserversorgung:[null],
        boden:              [null],
        fenster:            [null],
        badmitfenster:      [null],
        wc:                 [null],
        aussenstellplatz:   [null],
        innenturen:         [null],
        kuchemitfenster:    [null],
        betreuteswohnen:    [null],
        seniorengerechtes:  [null],
        rollstuhlgerecht:   [null],
        kabelanschluss:     [null],
        teilung:            [null],
      }),
      lage: this.fb.group({
        lage:              [null],
        infrastruktur:     [null],
        verkehr:           [null],
        autobahnauffahrt:  [null],
        haltestelle:       [null],
      }),
    });
  }

  // ── Patch form from API response ────────────────────────────────────────────
  private patchForm(p: any): void {
    this.form.patchValue({
      basicInfo: {
        adresseobjekt:    p.adresseobjekt,
        objektart:        p.objektart,
        nutzungsart:      p.nutzungsart,
        termin:           p.termin,
        immobilienberater:p.immobilienberater,
        herkunft:         p.herkunft,
        verwaltung:       p.verwaltung,
        wurdedieimmobilie:p.wurdedieimmobilie,
        liegtbereits:     p.liegtbereits,
        denkmalschutz:    p.denkmalschutz,
        bezugmoglichab:   p.bezugmoglichab,
        absprachemitihnen:p.absprachemitihnen,
      },
      kontakt: {
        name1:     p.name1,
        telefon1:  p.telefon1,
        email:     p.email,
        eigentumers:p.anzahlEigentuemer,
      },
      groessen: {
        wohnflache:         p.wohnflache,
        anzahizimmer:       p.anzahizimmer,
        nutzflache:         p.nutzflache,
        grundstuckgrosse:   p.grundstuckgrosse,
        etage:              p.etage,
        etagenzahigesamt:   p.etagenzahigesamt,
        anzahiwohneinheiten:p.anzahiwohneinheiten,
        balkonanzahl:       p.balkonanzahl,
        anzahlbadezimmer:   p.anzahlbadezimmer,
        wohneinheiten:      p.wohneinheiten,
      },
      preis: {
        preisvorstellung: p.preisvorstellung,
        stellplatz:       p.stellplatz,
        einbaukuche:      p.einbaukuche,
      },
      gebaude: {
        baujahr:           p.baujahr,
        bauweise:          p.bauweise,
        zustand:           p.zustand,
        aussenfassade:     p.aussenfassade,
        warmedammung:      p.warmedammung,
        baustil:           p.baustil,
        keller:            p.keller,
        elektrikausbaujahr:p.elektrikausbaujahr,
        fischalter:        p.fischalter,
        personenuafzug:    p.personenuafzug,
        garage:            p.garage,
        gemeinschaftliche: p.gemeinschaftliche,
        erbbaurecht:       p.erbbaurecht,
      },
      ausstattung: {
        heizung:             p.heizung,
        befeuereng:          p.befeuereng,
        warmwasserversorgung:p.warmwasserversorgung,
        boden:               p.boden,
        fenster:             p.fenster,
        badmitfenster:       p.badmitfenster,
        wc:                  p.wc,
        aussenstellplatz:    p.aussenstellplatz,
        innenturen:          p.innenturen,
        kuchemitfenster:     p.kuchemitfenster,
        betreuteswohnen:     p.betreuteswohnen,
        seniorengerechtes:   p.seniorengerechtes,
        rollstuhlgerecht:    p.rollstuhlgerecht,
        kabelanschluss:      p.kabelanschluss,
        teilung:             p.teilung,
      },
      lage: {
        lage:             p.lage,
        infrastruktur:    p.infrastruktur,
        verkehr:          p.verkehr,
        autobahnauffahrt: p.autobahnauffahrt,
        haltestelle:      p.haltestelle,
      },
    });
  }

  // ── Navigation ──────────────────────────────────────────────────────────────
  next(): void {
    if (this.currentStepIndex === STEPS.length - 1) {
      this.submit();
      return;
    }
    this.completedSteps.add(STEPS[this.currentStepIndex].key);
    this.currentStepIndex++;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  back(): void {
    if (this.currentStepIndex > 0) {
      this.currentStepIndex--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  goToStep(index: number): void {
    this.currentStepIndex = index;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }


  // ── Submit ──────────────────────────────────────────────────────────────────
  submit(): void {
    const bi = this.form.get('basicInfo')!;
    if (bi.get('adresseobjekt')?.invalid) {
      this.goToStep(0);
      this.snack.open('Bitte Adresse angeben.', 'OK', { duration: 3000, panelClass: 'snack-error' });
      return;
    }

    this.saving = true;
    const req = this.buildRequest();

    const obs = this.isEdit && this.propertyId
      ? this.api.updateProperty(this.propertyId, req)
      : this.api.createProperty(req);

    obs.subscribe({
      next: () => {
        this.saving = false;
        this.snack.open(
          this.isEdit ? 'Objekt gespeichert.' : 'Objekt angelegt.',
          'OK', { duration: 3000, panelClass: 'snack-success' }
        );
        this.router.navigate(['/objekte']);
      },
      error: () => {
        this.saving = false;
        this.snack.open('Fehler beim Speichern.', 'OK', { duration: 4000, panelClass: 'snack-error' });
      }
    });
  }

  private buildRequest(): Property {
    const v = this.form.value;
    const bi = v.basicInfo;
    const kt = v.kontakt;
    const gr = v.groessen;
    const pr = v.preis;
    const gb = v.gebaude;
    const au = v.ausstattung;
    const la = v.lage;

    const n = (val: any): number | null => (val !== null && val !== '' && val !== undefined) ? +val : null;
    const s = (val: any): string | null => (val !== null && val !== '' && val !== undefined) ? String(val) : null;

    return {
      adresseobjekt:      bi.adresseobjekt,
      objektart:          s(bi.objektart),
      nutzungsart:        s(bi.nutzungsart),
      termin:             s(bi.termin),
      immobilienberater:  s(bi.immobilienberater),
      herkunft:           s(bi.herkunft),
      verwaltung:         s(bi.verwaltung),
      wurdedieimmobilie:  s(bi.wurdedieimmobilie),
      liegtbereits:       s(bi.liegtbereits),
      denkmalschutz:      s(bi.denkmalschutz),
      bezugmoglichab:     s(bi.bezugmoglichab),
      absprachemitihnen:  s(bi.absprachemitihnen),
      name1:              s(kt.name1),
      telefon1:           s(kt.telefon1),
      email:              s(kt.email),
      anzahlEigentuemer:  n(kt.eigentumers),
      wohnflache:         n(gr.wohnflache),
      anzahizimmer:       n(gr.anzahizimmer),
      nutzflache:         n(gr.nutzflache),
      grundstuckgrosse:   n(gr.grundstuckgrosse),
      etage:              n(gr.etage),
      etagenzahigesamt:   n(gr.etagenzahigesamt),
      anzahiwohneinheiten:n(gr.anzahiwohneinheiten),
      balkonanzahl:       n(gr.balkonanzahl),
      anzahlbadezimmer:   n(gr.anzahlbadezimmer),
      wohneinheiten:      s(gr.wohneinheiten),
      preisvorstellung:   n(pr.preisvorstellung),
      stellplatz:         n(pr.stellplatz),
      einbaukuche:        n(pr.einbaukuche),

      baujahr:            n(gb.baujahr),
      bauweise:           s(gb.bauweise),
      zustand:            s(gb.zustand),
      aussenfassade:      s(gb.aussenfassade),
      warmedammung:       s(gb.warmedammung),
      baustil:            s(gb.baustil),
      keller:             s(gb.keller),
      elektrikausbaujahr: n(gb.elektrikausbaujahr),
      fischalter:         s(gb.fischalter),
      personenuafzug:     s(gb.personenuafzug),
      garage:             s(gb.garage),
      gemeinschaftliche:  s(gb.gemeinschaftliche),
      erbbaurecht:        s(gb.erbbaurecht),
      heizung:            s(au.heizung),
      befeuereng:         s(au.befeuereng),
      warmwasserversorgung:s(au.warmwasserversorgung),
      boden:              s(au.boden),
      fenster:            s(au.fenster),
      badmitfenster:      s(au.badmitfenster),
      wc:                 s(au.wc),
      aussenstellplatz:   s(au.aussenstellplatz),
      innenturen:         s(au.innenturen),
      kuchemitfenster:    s(au.kuchemitfenster),
      betreuteswohnen:    s(au.betreuteswohnen),
      seniorengerechtes:  s(au.seniorengerechtes),
      rollstuhlgerecht:   s(au.rollstuhlgerecht),
      kabelanschluss:     s(au.kabelanschluss),
      teilung:            s(au.teilung),
      lage:               s(la.lage),
      infrastruktur:      s(la.infrastruktur),
      verkehr:            s(la.verkehr),
      autobahnauffahrt:   n(la.autobahnauffahrt),
      haltestelle:        n(la.haltestelle),
    };
  }
}

