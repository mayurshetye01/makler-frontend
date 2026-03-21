import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { ApiService } from '../core/api.service';

interface StepConfig {
  id: number;
  title: string;
  sections: SectionConfig[];
}

interface SectionConfig {
  id: string;
  title: string;
  fields: FieldConfig[];
  collapsed?: boolean;
}

interface FieldConfig {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'email' | 'textarea' | 'select';
  rows?: number;
  min?: number;
  max?: number;
  options?: { label: string; value: string }[];
  required?: boolean;
}

@Component({
  selector: 'app-objekterfassung',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatIconModule,
    MatSelectModule
  ],
  styles: [`
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;
    }

    /* ─────────────────────────────────────────────────────
       MOBILE LAYOUT (primary)
       ───────────────────────────────────────────────────── */
    .container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background: #F8FAFC;
    }

    .mobile-header {
      background: white;
      border-bottom: 1px solid #e5e7eb;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .mobile-header-back {
      background: none;
      border: none;
      font-size: 22px;
      cursor: pointer;
      color: #3B82F6;
      padding: 4px 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .mobile-header-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
      flex: 1;
    }

    /* ─────────────────────────────────────────────────────
       PROGRESS BAR & STEP INFO
       ───────────────────────────────────────────────────── */
    .progress-section {
      background: white;
      border-bottom: 1px solid #e5e7eb;
      padding: 12px 16px;
    }

    .step-counter {
      font-size: 11px;
      color: #64748b;
      font-weight: 500;
      margin-bottom: 6px;
      letter-spacing: 0.3px;
    }

    .progress-dots {
      display: flex;
      gap: 4px;
      margin-bottom: 10px;
      justify-content: center;
    }

    .progress-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #cbd5e1;
      border: none;
      padding: 0;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .progress-dot.active {
      background: #3B82F6;
      width: 8px;
      height: 8px;
    }

    .progress-dot.completed {
      background: #22C55E;
    }

    .step-title {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      color: #1e293b;
      text-align: center;
    }

    /* ─────────────────────────────────────────────────────
       CONTENT AREA
       ───────────────────────────────────────────────────── */
    .content {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      padding-bottom: 140px;
      -webkit-overflow-scrolling: touch;
    }

    .step-content {
      animation: slideIn 0.3s ease-out;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    /* ─────────────────────────────────────────────────────
       SECTION ACCORDION
       ───────────────────────────────────────────────────── */
    .section-group {
      margin-bottom: 0;
      background: white;
      border-radius: 6px;
      border: 1px solid #e5e7eb;
      overflow: hidden;
      margin-bottom: 10px;
    }

    .section-header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      cursor: pointer;
      user-select: none;
      background: #f8fafc;
      border-bottom: 1px solid #e5e7eb;
      transition: background 0.2s;
    }

    .section-header:active {
      background: #f0f7ff;
    }

    .section-icon {
      width: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      color: #3B82F6;
      font-weight: bold;
      transition: transform 0.3s ease;
    }

    .section-icon.open {
      transform: rotate(180deg);
    }

    .section-title {
      font-size: 13px;
      font-weight: 600;
      color: #3B82F6;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      flex: 1;
    }

    .section-body {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.3s ease, padding 0.3s ease;
    }

    .section-body.open {
      max-height: 8000px;
    }

    .section-content {
      padding: 16px 14px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    /* ─────────────────────────────────────────────────────
       FORM FIELDS
       ───────────────────────────────────────────────────── */
    mat-form-field {
      width: 100%;
    }

    .form-row {
      display: flex;
      gap: 12px;
    }

    .form-row mat-form-field {
      flex: 1;
    }

    /* ─────────────────────────────────────────────────────
       STICKY FOOTER
       ───────────────────────────────────────────────────── */
    .footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: white;
      border-top: 1px solid #e5e7eb;
      padding: 12px 16px;
      display: flex;
      gap: 12px;
      z-index: 100;
      box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.08);
    }

    .footer button {
      flex: 1;
      min-height: 44px;
      font-size: 14px;
      font-weight: 500;
      border-radius: 4px;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .footer .back-btn {
      background: #f1f5f9;
      color: #475569;
    }

    .footer .back-btn:active:not(:disabled) {
      background: #e2e8f0;
    }

    .footer .back-btn:disabled {
      color: #cbd5e1;
      cursor: not-allowed;
    }

    .footer .next-btn {
      background: #3B82F6;
      color: white;
    }

    .footer .next-btn:active:not(:disabled) {
      background: #2563EB;
    }

    .footer .next-btn:disabled {
      background: #cbd5e1;
      cursor: not-allowed;
    }

    /* ─────────────────────────────────────────────────────
       DESKTOP LAYOUT (hidden by default, shown on larger screens)
       ───────────────────────────────────────────────────── */
    .desktop-view {
      display: none;
    }

    @media (min-width: 1024px) {
      .mobile-view {
        display: none !important;
      }

      .desktop-view {
        display: block;
      }

      .page-container {
        max-width: 1100px;
        margin: 24px auto;
        padding: 0 16px;
      }

      .desktop-title {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 24px;
      }

      .desktop-title h1 {
        margin: 0;
        font-size: 28px;
        font-weight: 700;
        color: #1e293b;
      }

      .desktop-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 24px;
      }

      .desktop-section {
        background: white;
        border-radius: 6px;
        border: 1px solid #e5e7eb;
        padding: 20px;
      }

      .desktop-section-title {
        font-size: 14px;
        font-weight: 600;
        color: #3B82F6;
        text-transform: uppercase;
        letter-spacing: 0.3px;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid #e5e7eb;
      }

      .desktop-form-group {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      mat-form-field {
        width: 100%;
      }

      .desktop-actions {
        display: flex;
        gap: 12px;
        margin-top: 24px;
        grid-column: 1 / -1;
      }

      .desktop-actions button {
        flex: 1;
        min-height: 40px;
      }
    }

    /* ─────────────────────────────────────────────────────
       STATUS CHIPS (from original)
       ───────────────────────────────────────────────────── */
    .status-chip-PENDING  { background: #fff3cd !important; color: #856404 !important; }
    .status-chip-SIGNED   { background: #d1e7dd !important; color: #0f5132 !important; }
    .status-chip-DECLINED { background: #f8d7da !important; color: #842029 !important; }
    .status-chip-DRAFT        { background: #e2e3e5 !important; color: #41464b !important; }
    .status-chip-SYNCED_TO_ONOFFICE { background: #cfe2ff !important; color: #084298 !important; }
    .status-chip-LISTED   { background: #d1e7dd !important; color: #0f5132 !important; }
  `],
  template: `
    <!-- MOBILE VIEW -->
    <div class="mobile-view" *ngIf="true">
      <div class="container">
        <!-- Header -->
        <div class="mobile-header">
          <button class="mobile-header-back" (click)="goBack()">←</button>
          <h1 class="mobile-header-title">
            {{ editId ? 'Bearbeiten #' + editId : 'Neu erfassen' }}
          </h1>
        </div>

        <!-- Progress & Step Info -->
        <div class="progress-section">
          <div class="step-counter">Schritt {{ currentStep + 1 }} von {{ steps.length }}</div>
          <div class="progress-dots">
            <button *ngFor="let i of getStepRange()"
                    class="progress-dot"
                    [class.active]="i === currentStep"
                    [class.completed]="i < currentStep"
                    (click)="goToStep(i)"
                    [attr.aria-label]="'Zu Schritt ' + (i + 1)">
            </button>
          </div>
          <h2 class="step-title">{{ steps[currentStep].title }}</h2>
        </div>

        <!-- Content -->
        <div class="content">
          <div class="step-content">
            <!-- Render sections for current step -->
            <div *ngFor="let section of steps[currentStep].sections" class="section-group">
              <div class="section-header" (click)="toggleSection(section.id)">
                <span class="section-icon" [class.open]="openSections[section.id]">▼</span>
                <span class="section-title">{{ section.title }}</span>
              </div>
              <div class="section-body" [class.open]="openSections[section.id]">
                <div class="section-content">
                  <ng-container *ngFor="let field of section.fields">
                    <!-- Text/Email/Number inputs -->
                    <ng-container *ngIf="field.type !== 'textarea' && field.type !== 'select'">
                      <mat-form-field appearance="outline">
                        <mat-label>{{ field.label }}</mat-label>
                        <input matInput
                               [formControl]="getControl(field.name)"
                               [type]="field.type || 'text'"
                               [min]="field.min"
                               [max]="field.max">
                      </mat-form-field>
                    </ng-container>

                    <!-- Textarea -->
                    <ng-container *ngIf="field.type === 'textarea'">
                      <mat-form-field appearance="outline">
                        <mat-label>{{ field.label }}</mat-label>
                        <textarea matInput
                                  [formControl]="getControl(field.name)"
                                  [rows]="field.rows || 3">
                        </textarea>
                      </mat-form-field>
                    </ng-container>

                    <!-- Select -->
                    <ng-container *ngIf="field.type === 'select' && field.options">
                      <mat-form-field appearance="outline">
                        <mat-label>{{ field.label }}</mat-label>
                        <mat-select [formControl]="getControl(field.name)">
                          <mat-option *ngFor="let opt of field.options" [value]="opt.value">
                            {{ opt.label }}
                          </mat-option>
                        </mat-select>
                      </mat-form-field>
                    </ng-container>
                  </ng-container>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <button class="back-btn" (click)="prevStep()" [disabled]="currentStep === 0">
            ← Zurück
          </button>
          <button class="next-btn" (click)="nextStep()" [disabled]="loading">
            {{ currentStep === steps.length - 1 ? 'Speichern' : 'Weiter →' }}
          </button>
        </div>
      </div>

      <mat-progress-bar *ngIf="loading" mode="indeterminate"></mat-progress-bar>
    </div>

    <!-- DESKTOP VIEW -->
    <div class="desktop-view">
      <div class="page-container">
        <div class="desktop-title">
          <button mat-icon-button (click)="goBack()">
            <mat-icon>arrow_back</mat-icon>
          </button>
          <h1>{{ editId ? 'Objekt bearbeiten #' + editId : 'Objekterfassung' }}</h1>
        </div>

        <mat-progress-bar *ngIf="loading" mode="indeterminate"></mat-progress-bar>

        <div class="desktop-content">
          <ng-container *ngFor="let section of getAllSections()">
            <div class="desktop-section">
              <div class="desktop-section-title">{{ section.title }}</div>
              <div class="desktop-form-group">
                <ng-container *ngFor="let field of section.fields">
                  <!-- Text/Email/Number -->
                  <ng-container *ngIf="field.type !== 'textarea' && field.type !== 'select'">
                    <mat-form-field appearance="outline">
                      <mat-label>{{ field.label }}</mat-label>
                      <input matInput
                             [formControl]="getControl(field.name)"
                             [type]="field.type || 'text'"
                             [min]="field.min"
                             [max]="field.max">
                    </mat-form-field>
                  </ng-container>

                  <!-- Textarea -->
                  <ng-container *ngIf="field.type === 'textarea'">
                    <mat-form-field appearance="outline">
                      <mat-label>{{ field.label }}</mat-label>
                      <textarea matInput
                                [formControl]="getControl(field.name)"
                                [rows]="field.rows || 3">
                      </textarea>
                    </mat-form-field>
                  </ng-container>

                  <!-- Select -->
                  <ng-container *ngIf="field.type === 'select' && field.options">
                    <mat-form-field appearance="outline">
                      <mat-label>{{ field.label }}</mat-label>
                      <mat-select [formControl]="getControl(field.name)">
                        <mat-option *ngFor="let opt of field.options" [value]="opt.value">
                          {{ opt.label }}
                        </mat-option>
                      </mat-select>
                    </mat-form-field>
                  </ng-container>
                </ng-container>
              </div>
            </div>
          </ng-container>

          <div style="grid-column: 1 / -1; display: flex; gap: 12px;">
            <button mat-stroked-button (click)="goBack()">Abbrechen</button>
            <button mat-raised-button color="primary" (click)="submit()" [disabled]="loading">
              {{ editId ? 'Aktualisieren' : 'Speichern' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ObjekterfassungComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = false;
  editId: number | null = null;
  currentStep = 0;
  openSections: { [key: string]: boolean } = {};

  // Form controls
  form = this.fb.group({
    // Step 1: Basic Info
    termin: [''],
    immobilienberater: [''],
    herkunft: [''],

    // Step 2: Owner/Contact
    name1: [''],
    adresseobjekt: ['', Validators.required],
    telefon1: [''],
    email: ['', Validators.email],
    verwaltung: [''],

    // Step 3: Price & Sizes
    eigentumers: [null as any],
    stellplatz: [null as any],
    einbaukuche: [null as any],
    objektart: [''],
    baujahr: [null as any],
    wohnflache: [null as any],
    anzahizimmer: [null as any],
    nutzflache: [null as any],

    // Step 4: Building
    grundstuckgrosse: [null as any],
    bezugmoglichab: [''],
    denkmalschutz: [''],
    nutzungsart: [''],
    bauweise: [''],
    aussenfassade: [''],
    warmedammung: [''],
    baustil: [''],
    keller: [''],
    zustand: [''],
    elektrikausbaujahr: [null as any],
    erbbaurecht: [''],

    // Step 5: Features & Amenities
    balkonanzahl: [null as any],
    fischalter: [''],
    etage: [null as any],
    etagezahigesamt: [null as any],
    anzahiwohneinheiten: [null as any],
    wohneinheiten: [''],
    personenuafzug: [''],
    garage: [''],
    gemeinschaftliche: [''],
    heizung: [''],
    befeuereng: [''],
    warmwasserversorgung: [''],
    badmitfenster: [''],
    anzahlbadezimmer: [null as any],
    wc: [''],
    aussenstellplatz: [''],
    boden: [''],
    fenster: [''],
    innenturen: [''],
    kuchemitfenster: [''],
    kabelanschluss: [''],

    // Step 6: Accessibility
    betreuteswohnen: [''],
    seniorengerechtes: [''],
    rollstuhlgerecht: [''],
    teilung: [''],

    // Step 7: Location & Notes
    lage: [''],
    infrastruktur: [''],
    verkehr: [''],
    autobahnauffahrt: [null as any],
    haltestelle: [null as any],
    absprachemitihnen: ['']
  });

  steps: StepConfig[] = [
    {
      id: 0,
      title: 'Basis Info',
      sections: [
        {
          id: 'basic-info',
          title: 'Grundinformation',
          fields: [
            { name: 'termin', label: 'Termin', type: 'text' },
            { name: 'immobilienberater', label: 'Immobilienberater', type: 'text' },
            { name: 'herkunft', label: 'Herkunft / Tippgeber', type: 'textarea', rows: 2 }
          ]
        }
      ]
    },
    {
      id: 1,
      title: 'Eigentümer & Kontakt',
      sections: [
        {
          id: 'owner-contact',
          title: 'Kontaktinformationen',
          fields: [
            { name: 'name1', label: 'Name Eigentümer', type: 'text' },
            { name: 'adresseobjekt', label: 'Adresse Objekt *', type: 'text', required: true },
            { name: 'telefon1', label: 'Telefon Privat', type: 'text' },
            { name: 'email', label: 'E-Mail Adresse', type: 'email' },
            { name: 'verwaltung', label: 'Verwaltung', type: 'text' }
          ]
        }
      ]
    },
    {
      id: 2,
      title: 'Preis & Größen',
      sections: [
        {
          id: 'pricing',
          title: 'Preisvorstellungen',
          fields: [
            { name: 'eigentumers', label: 'Preisvorstellung Eigentümer (€)', type: 'number' },
            { name: 'stellplatz', label: 'Preis inkl. Stellplatz (€)', type: 'number' },
            { name: 'einbaukuche', label: 'Preis inkl. Einbauküche (€)', type: 'number' }
          ]
        },
        {
          id: 'sizes',
          title: 'Objekttyp & Größen',
          fields: [
            { name: 'objektart', label: 'Objektart', type: 'text' },
            { name: 'baujahr', label: 'Baujahr', type: 'number', min: 1800, max: 2026 },
            { name: 'wohnflache', label: 'Wohnfläche (m²)', type: 'number' },
            { name: 'anzahizimmer', label: 'Anzahl Zimmer', type: 'number' },
            { name: 'nutzflache', label: 'Nutzfläche (m²)', type: 'number' }
          ]
        }
      ]
    },
    {
      id: 3,
      title: 'Gebäude & Bauweise',
      sections: [
        {
          id: 'property-details',
          title: 'Grundstück & Bezug',
          fields: [
            { name: 'grundstuckgrosse', label: 'Grundstückgröße (m²)', type: 'number' },
            { name: 'bezugmoglichab', label: 'Bezugmöglichkeit ab', type: 'text' },
            { name: 'denkmalschutz', label: 'Denkmalschutz', type: 'text' },
            { name: 'erbbaurecht', label: 'Erbbaurecht', type: 'text' }
          ]
        },
        {
          id: 'construction',
          title: 'Bauweise & Zustand',
          fields: [
            { name: 'bauweise', label: 'Bauweise', type: 'text' },
            { name: 'aussenfassade', label: 'Außenfassade', type: 'text' },
            { name: 'warmedammung', label: 'Wärmedämmung', type: 'text' },
            { name: 'baustil', label: 'Baustil', type: 'text' },
            { name: 'keller', label: 'Keller', type: 'text' },
            { name: 'zustand', label: 'Zustand', type: 'text' },
            { name: 'elektrikausbaujahr', label: 'Elektrik (Baujahr)', type: 'number' }
          ]
        }
      ]
    },
    {
      id: 4,
      title: 'Ausstattung & Einheit',
      sections: [
        {
          id: 'unit-info',
          title: 'Wohneinheit',
          fields: [
            { name: 'balkonanzahl', label: 'Balkon Anzahl', type: 'number' },
            { name: 'etage', label: 'Etage', type: 'number' },
            { name: 'etagezahigesamt', label: 'Etagenzahl gesamt', type: 'number' },
            { name: 'anzahiwohneinheiten', label: 'Wohneinheiten gesamt', type: 'number' }
          ]
        },
        {
          id: 'heating-energy',
          title: 'Heizung & Energie',
          fields: [
            { name: 'heizung', label: 'Heizung', type: 'text' },
            { name: 'befeuereng', label: 'Befeuerung', type: 'text' },
            { name: 'warmwasserversorgung', label: 'Warmwasserversorgung', type: 'text' }
          ]
        },
        {
          id: 'interior',
          title: 'Innenausstattung',
          fields: [
            { name: 'badmitfenster', label: 'Bad mit Fenster', type: 'text' },
            { name: 'anzahlbadezimmer', label: 'Anzahl Badezimmer', type: 'number' },
            { name: 'boden', label: 'Boden', type: 'text' },
            { name: 'innenturen', label: 'Innentüren', type: 'text' },
            { name: 'fenster', label: 'Fenster (Beschreibung)', type: 'textarea', rows: 2 }
          ]
        }
      ]
    },
    {
      id: 5,
      title: 'Barrierefreiheit',
      sections: [
        {
          id: 'accessibility',
          title: 'Barrierefreiheit & Besonderheiten',
          fields: [
            { name: 'betreuteswohnen', label: 'Betreutes Wohnen', type: 'text' },
            { name: 'seniorengerechtes', label: 'Seniorengerechtes Wohnen', type: 'text' },
            { name: 'rollstuhlgerecht', label: 'Rollstuhlgerecht', type: 'text' },
            { name: 'teilung', label: 'Teilung möglich', type: 'text' }
          ]
        }
      ]
    },
    {
      id: 6,
      title: 'Lage & Abschluss',
      sections: [
        {
          id: 'location-infrastructure',
          title: 'Lage & Infrastruktur',
          fields: [
            { name: 'lage', label: 'Lage', type: 'textarea', rows: 2 },
            { name: 'verkehr', label: 'Verkehrsanbindung', type: 'textarea', rows: 2 },
            { name: 'autobahnauffahrt', label: 'Fahrminuten bis Autobahn', type: 'number' },
            { name: 'haltestelle', label: 'Fußminuten bis ÖPNV', type: 'number' },
            { name: 'infrastruktur', label: 'Infrastruktur', type: 'textarea', rows: 2 },
            { name: 'absprachemitihnen', label: 'Absprache Fotos / Mieter', type: 'textarea', rows: 2 }
          ]
        }
      ]
    }
  ];

  constructor() {
    // Initialize open sections (first section of each step open by default)
    this.steps.forEach(step => {
      if (step.sections.length > 0) {
        this.openSections[step.sections[0].id] = true;
      }
    });
  }

  ngOnInit(): void {
    this.editId = this.route.snapshot.queryParamMap.get('id') ?
      parseInt(this.route.snapshot.queryParamMap.get('id')!) : null;

    if (this.editId) {
      this.loading = true;
      this.api.getProperty(this.editId).subscribe({
        next: (prop) => {
          this.loading = false;
          this.form.patchValue(prop);
        },
        error: (err) => {
          this.loading = false;
          this.snack.open('Objekt konnte nicht geladen werden.', 'OK', { duration: 5000 });
          this.router.navigate(['/objekte']);
        }
      });
    }
  }

  getControl(fieldName: string): FormControl {
    return this.form.get(fieldName) as FormControl;
  }

  getStepRange(): number[] {
    return Array.from({ length: this.steps.length }, (_, i) => i);
  }

  getAllSections(): SectionConfig[] {
    return this.steps.flatMap(s => s.sections);
  }

  toggleSection(sectionId: string): void {
    this.openSections[sectionId] = !this.openSections[sectionId];
  }

  goToStep(step: number): void {
    if (step >= 0 && step < this.steps.length) {
      this.currentStep = step;
      // Open first section of the new step
      const firstSection = this.steps[step].sections[0];
      if (firstSection) {
        this.openSections[firstSection.id] = true;
      }
    }
  }

  prevStep(): void {
    if (this.currentStep > 0) {
      this.goToStep(this.currentStep - 1);
    }
  }

  nextStep(): void {
    if (this.currentStep === this.steps.length - 1) {
      this.submit();
    } else if (this.currentStep < this.steps.length - 1) {
      this.goToStep(this.currentStep + 1);
    }
  }

  goBack(): void {
    this.router.navigate(['/objekte']);
  }

  submit(): void {
    if (this.form.get('adresseobjekt')!.invalid) {
      this.snack.open('Bitte Adresse Objekt eingeben.', 'OK', { duration: 4000 });
      return;
    }

    this.loading = true;
    const raw = this.form.getRawValue();
    const payload: any = {};

    for (const [key, value] of Object.entries(raw)) {
      payload[key] = value === '' ? null : value;
    }

    const request$ = this.editId
      ? this.api.updateProperty(this.editId, payload)
      : this.api.createProperty(payload);

    request$.subscribe({
      next: (res) => {
        this.loading = false;
        const msg = this.editId
          ? `Objekt #${res.id} aktualisiert.`
          : `Objekt gespeichert.`;
        this.snack.open(msg, 'OK', { duration: 5000, panelClass: ['snack-success'] });
        this.router.navigate(['/objekte']);
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message ?? err?.message ?? 'Unbekannter Fehler';
        this.snack.open(`Fehler: ${msg}`, 'OK', { duration: 8000, panelClass: ['snack-error'] });
      }
    });
  }
}

