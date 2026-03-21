import { Component, OnInit, inject, Pipe, PipeTransform } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatBottomSheet, MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { trigger, transition, style, animate } from '@angular/animations';
import { ApiService, PropertyRequest } from '../core/api.service';

// ── Pipe for FormGroup casting in template ──────────────────────────────────
@Pipe({ name: 'asFormGroup', standalone: true, pure: true })
export class AsFormGroupPipe implements PipeTransform {
  transform(ctrl: AbstractControl | null): FormGroup {
    return ctrl as FormGroup;
  }
}

// ── Step definitions ────────────────────────────────────────────────────────
export interface StepDef {
  key: string;
  label: string;
  icon: string;
}

export const STEPS: StepDef[] = [
  { key: 'basicInfo',  label: 'Basis',      icon: 'home' },
  { key: 'kontakt',    label: 'Kontakt',     icon: 'person' },
  { key: 'groessen',   label: 'Größen',      icon: 'straighten' },
  { key: 'preis',      label: 'Preis',       icon: 'euro' },
  { key: 'gebaude',    label: 'Gebäude',     icon: 'apartment' },
  { key: 'ausstattung',label: 'Ausstattung', icon: 'star' },
  { key: 'lage',       label: 'Lage',        icon: 'place' },
  { key: 'review',     label: 'Übersicht',   icon: 'checklist' },
];

// ── Bottom-sheet navigator ──────────────────────────────────────────────────
@Component({
  selector: 'app-step-navigator-sheet',
  standalone: true,
  imports: [CommonModule, MatListModule, MatIconModule],
  template: `
    <div class="nav-sheet">
      <div class="nav-sheet-title">Zu Schritt springen</div>
      <mat-list>
        <mat-list-item
          *ngFor="let step of steps; let i = index"
          class="nav-item"
          [class.nav-item--current]="i === currentStep"
          [class.nav-item--done]="completedSteps.has(step.key)"
          (click)="select(i)">
          <mat-icon matListItemIcon [class.done-icon]="completedSteps.has(step.key)">
            {{ completedSteps.has(step.key) ? 'check_circle' : step.icon }}
          </mat-icon>
          <span matListItemTitle>{{ step.label }}</span>
          <span matListItemMeta *ngIf="i === currentStep" class="current-badge">●</span>
        </mat-list-item>
      </mat-list>
    </div>
  `,
  styles: [`
    .nav-sheet { padding: 8px 0 24px; }
    .nav-sheet-title {
      font-size: 12px; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.08em; color: #64748B; padding: 8px 16px 12px;
    }
    mat-list-item { cursor: pointer; border-radius: 6px; margin: 0 8px; }
    mat-list-item:active { background: #F1F5F9; }
    .nav-item--current mat-icon, .nav-item--current span { color: #3B82F6 !important; font-weight: 700; }
    .nav-item--done mat-icon { color: #22C55E !important; }
    .done-icon { color: #22C55E !important; }
    .current-badge { color: #3B82F6; font-size: 10px; }
  `]
})
export class StepNavigatorSheetComponent {
  steps = STEPS;
  currentStep = 0;
  completedSteps = new Set<string>();
  private sheetRef = inject(MatBottomSheetRef);

  select(index: number): void {
    this.sheetRef.dismiss(index);
  }
}

// ── Main component ──────────────────────────────────────────────────────────
@Component({
  selector: 'app-objekterfassung',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatSnackBarModule,
    MatBottomSheetModule, MatCheckboxModule,
    MatProgressSpinnerModule,
    AsFormGroupPipe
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

  <!-- Inline header (no sticky) -->
  <div class="step-header">
    <div class="step-title-row">
      <span class="step-label step-label--clickable" (click)="openNavigator()" role="button" tabindex="0" (keyup.enter)="openNavigator()">{{ currentStepDef.label }} <mat-icon class="step-label-arrow">expand_more</mat-icon></span>
      <div class="progress-dots">
      <span *ngFor="let s of steps; let i = index"
            class="dot"
            [class.dot--done]="completedSteps.has(s.key)"
            [class.dot--current]="i === currentStepIndex"
            (click)="goToStep(i)">
      </span>
      </div>
      <span class="step-count">{{ currentStepIndex + 1 }} / {{ steps.length }}</span>
    </div>
  </div>

  <!-- Loading spinner -->
  <div *ngIf="loading" class="loading-overlay">
    <mat-spinner diameter="36"></mat-spinner>
  </div>

  <!-- Step content -->
  <div class="step-body" *ngIf="!loading">

    <!-- ── STEP 0: Basis ─────────────────────────────────────── -->
    <div *ngIf="currentStepIndex === 0" [@stepAnim] [formGroup]="form.get('basicInfo')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Adresse des Objekts *</mat-label>
        <input matInput formControlName="adresseobjekt" placeholder="Musterstraße 1, 80000 München">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Objektart</mat-label>
        <mat-select formControlName="objektart">
          <mat-option *ngFor="let o of objektartOptions" [value]="o">{{ o }}</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Nutzungsart</mat-label>
        <mat-select formControlName="nutzungsart">
          <mat-option value="wohnen">Wohnen</mat-option>
          <mat-option value="gewerbe">Gewerbe</mat-option>
          <mat-option value="gemischt">Gemischt</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Termin</mat-label>
        <input matInput formControlName="termin" type="date">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Immobilienberater</mat-label>
        <input matInput formControlName="immobilienberater">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Herkunft</mat-label>
        <input matInput formControlName="herkunft">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Verwaltung</mat-label>
        <input matInput formControlName="verwaltung">
      </mat-form-field>

      <!-- Collapsible: More details -->
      <div class="collapsible-trigger" (click)="toggleSection('basicMore')">
        <mat-icon>{{ openSections.has('basicMore') ? 'expand_less' : 'expand_more' }}</mat-icon>
        <span>Weitere Details</span>
      </div>
      <div *ngIf="openSections.has('basicMore')" class="collapsible-body">
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Wurde die Immobilie bereits auf dem Markt angeboten?</mat-label>
          <mat-select formControlName="wurdedieimmobilie">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Liegt bereits ein Energieausweis vor?</mat-label>
          <mat-select formControlName="liegtbereits">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Denkmalschutz</mat-label>
          <mat-select formControlName="denkmalschutz">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Bezug möglich ab</mat-label>
          <input matInput formControlName="bezugmoglichab" type="date">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>In Absprache mit Ihnen bzw. dem Mieter werden wir Fotos aufnehmen</mat-label>
          <textarea matInput formControlName="absprachemitihnen" rows="3"></textarea>
        </mat-form-field>
      </div>
    </div>

    <!-- ── STEP 1: Kontakt ───────────────────────────────────── -->
    <div *ngIf="currentStepIndex === 1" [@stepAnim] [formGroup]="form.get('kontakt')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Name Eigentümer</mat-label>
        <input matInput formControlName="name1">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Telefon</mat-label>
        <input matInput formControlName="telefon1" type="tel">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>E-Mail</mat-label>
        <input matInput formControlName="email" type="email">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Anzahl Eigentümer</mat-label>
        <input matInput formControlName="eigentumers" type="number" min="1">
      </mat-form-field>
    </div>

    <!-- ── STEP 2: Größen ────────────────────────────────────── -->
    <div *ngIf="currentStepIndex === 2" [@stepAnim] [formGroup]="form.get('groessen')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Wohnfläche (m²)</mat-label>
        <input matInput formControlName="wohnflache" type="number">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Anzahl Zimmer</mat-label>
        <input matInput formControlName="anzahizimmer" type="number">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Nutzfläche (m²)</mat-label>
        <input matInput formControlName="nutzflache" type="number">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Grundstücksgröße (m²)</mat-label>
        <input matInput formControlName="grundstuckgrosse" type="number">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Etage</mat-label>
        <input matInput formControlName="etage" type="number">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Etagenzahl gesamt</mat-label>
        <input matInput formControlName="etagenzahigesamt" type="number">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Anzahl Wohneinheiten</mat-label>
        <input matInput formControlName="anzahiwohneinheiten" type="number">
      </mat-form-field>

      <!-- Collapsible: More size details -->
      <div class="collapsible-trigger" (click)="toggleSection('groessenMore')">
        <mat-icon>{{ openSections.has('groessenMore') ? 'expand_less' : 'expand_more' }}</mat-icon>
        <span>Weitere Maße</span>
      </div>
      <div *ngIf="openSections.has('groessenMore')" class="collapsible-body">
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Balkon Anzahl</mat-label>
          <input matInput formControlName="balkonanzahl" type="number">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Anzahl Badezimmer</mat-label>
          <input matInput formControlName="anzahlbadezimmer" type="number">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Wohneinheiten mtl.</mat-label>
          <input matInput formControlName="wohneinheiten">
        </mat-form-field>
      </div>
    </div>

    <!-- ── STEP 3: Preis ─────────────────────────────────────── -->
    <div *ngIf="currentStepIndex === 3" [@stepAnim] [formGroup]="form.get('preis')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Preisvorstellung des Eigentümers (€)</mat-label>
        <input matInput formControlName="preisvorstellung" type="number">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Preis inkl. Stellplatz (€)</mat-label>
        <input matInput formControlName="stellplatz" type="number">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Preis inkl. Einbauküche (€)</mat-label>
        <input matInput formControlName="einbaukuche" type="number">
      </mat-form-field>
    </div>

    <!-- ── STEP 4: Gebäude ───────────────────────────────────── -->
    <div *ngIf="currentStepIndex === 4" [@stepAnim] [formGroup]="form.get('gebaude')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Baujahr</mat-label>
        <input matInput formControlName="baujahr" type="number" placeholder="z.B. 1990">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Bauweise</mat-label>
        <mat-select formControlName="bauweise">
          <mat-option value="massiv">Massiv</mat-option>
          <mat-option value="fertighaus">Fertighaus</mat-option>
          <mat-option value="fachwerkbau">Fachwerkbau</mat-option>
          <mat-option value="holzbau">Holzbau</mat-option>
          <mat-option value="sonstiges">Sonstiges</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Zustand</mat-label>
        <mat-select formControlName="zustand">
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

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Außenfassade</mat-label>
        <input matInput formControlName="aussenfassade">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Wärmedämmung</mat-label>
        <input matInput formControlName="warmedammung">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Baustil</mat-label>
        <input matInput formControlName="baustil">
      </mat-form-field>

      <!-- Collapsible: More building -->
      <div class="collapsible-trigger" (click)="toggleSection('gebaudeMore')">
        <mat-icon>{{ openSections.has('gebaudeMore') ? 'expand_less' : 'expand_more' }}</mat-icon>
        <span>Weitere Gebäudedaten</span>
      </div>
      <div *ngIf="openSections.has('gebaudeMore')" class="collapsible-body">
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Keller</mat-label>
          <mat-select formControlName="keller">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
            <mat-option value="teilweise">Teilweise</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Elektrik Baujahr</mat-label>
          <input matInput formControlName="elektrikausbaujahr" type="number">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Fischalter</mat-label>
          <input matInput formControlName="fischalter">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Personenaufzug</mat-label>
          <mat-select formControlName="personenuafzug">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Garage</mat-label>
          <input matInput formControlName="garage">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Gemeinschaftliche Einrichtungen</mat-label>
          <input matInput formControlName="gemeinschaftliche">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Erbbaurecht</mat-label>
          <mat-select formControlName="erbbaurecht">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
      </div>
    </div>

    <!-- ── STEP 5: Ausstattung ───────────────────────────────── -->
    <div *ngIf="currentStepIndex === 5" [@stepAnim] [formGroup]="form.get('ausstattung')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Heizung</mat-label>
        <mat-select formControlName="heizung">
          <mat-option value="zentralheizung">Zentralheizung</mat-option>
          <mat-option value="etagenheizung">Etagenheizung</mat-option>
          <mat-option value="fernwaerme">Fernwärme</mat-option>
          <mat-option value="fussbodenheizung">Fußbodenheizung</mat-option>
          <mat-option value="ofenheizung">Ofenheizung</mat-option>
          <mat-option value="sonstiges">Sonstiges</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Befeuerung</mat-label>
        <input matInput formControlName="befeuereng">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Warmwasserversorgung</mat-label>
        <input matInput formControlName="warmwasserversorgung">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Boden</mat-label>
        <input matInput formControlName="boden">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Fenster</mat-label>
        <input matInput formControlName="fenster">
      </mat-form-field>

      <!-- Collapsible: More features -->
      <div class="collapsible-trigger" (click)="toggleSection('ausstattungMore')">
        <mat-icon>{{ openSections.has('ausstattungMore') ? 'expand_less' : 'expand_more' }}</mat-icon>
        <span>Weitere Ausstattung</span>
      </div>
      <div *ngIf="openSections.has('ausstattungMore')" class="collapsible-body">
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Bad mit Fenster</mat-label>
          <mat-select formControlName="badmitfenster">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>WC</mat-label>
          <input matInput formControlName="wc">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Außenstellplatz</mat-label>
          <input matInput formControlName="aussenstellplatz">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Innentüren</mat-label>
          <input matInput formControlName="innenturen">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Küche mit Fenster</mat-label>
          <mat-select formControlName="kuchemitfenster">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Betreutes Wohnen</mat-label>
          <mat-select formControlName="betreuteswohnen">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Seniorengerechtes Wohnen</mat-label>
          <mat-select formControlName="seniorengerechtes">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Rollstuhlgerecht</mat-label>
          <mat-select formControlName="rollstuhlgerecht">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Kabelanschluss</mat-label>
          <mat-select formControlName="kabelanschluss">
            <mat-option value="ja">Ja</mat-option>
            <mat-option value="nein">Nein</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Teilung</mat-label>
          <input matInput formControlName="teilung">
        </mat-form-field>
      </div>
    </div>

    <!-- ── STEP 6: Lage ──────────────────────────────────────── -->
    <div *ngIf="currentStepIndex === 6" [@stepAnim] [formGroup]="form.get('lage')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Lage</mat-label>
        <textarea matInput formControlName="lage" rows="3"></textarea>
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Infrastruktur</mat-label>
        <textarea matInput formControlName="infrastruktur" rows="3"></textarea>
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Verkehr</mat-label>
        <input matInput formControlName="verkehr">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Autobahnauffahrt (km)</mat-label>
        <input matInput formControlName="autobahnauffahrt" type="number">
      </mat-form-field>

      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Haltestelle (m)</mat-label>
        <input matInput formControlName="haltestelle" type="number">
      </mat-form-field>
    </div>

    <!-- ── STEP 7: Übersicht ─────────────────────────────────── -->
    <div *ngIf="currentStepIndex === 7" [@stepAnim]>
      <div class="review-section" *ngFor="let section of reviewSections">
        <div class="review-section-header">
          <span class="review-section-title">{{ section.label }}</span>
          <button mat-icon-button (click)="goToStep(section.stepIndex)" class="review-edit-btn">
            <mat-icon>edit</mat-icon>
          </button>
        </div>
        <div class="review-field" *ngFor="let field of section.fields">
          <span class="review-field-label">{{ field.label }}</span>
          <span class="review-field-value">{{ getFieldValue(section.group, field.key) || '—' }}</span>
        </div>
      </div>
    </div>

  </div><!-- step-body -->

  <!-- Bottom navigation (non-sticky, natural flow) -->
  <div class="bottom-nav">
    <button mat-stroked-button (click)="back()" *ngIf="currentStepIndex > 0" class="back-btn">
      <mat-icon>arrow_back</mat-icon> Zurück
    </button>
    <span class="nav-spacer"></span>
    <button mat-flat-button color="primary" (click)="next()" class="next-btn" [disabled]="saving">
      <span *ngIf="!saving">
        {{ currentStepIndex === steps.length - 1 ? (isEdit ? 'Speichern' : 'Anlegen') : 'Weiter' }}
        <mat-icon *ngIf="currentStepIndex < steps.length - 1">arrow_forward</mat-icon>
        <mat-icon *ngIf="currentStepIndex === steps.length - 1">check</mat-icon>
      </span>
      <mat-spinner *ngIf="saving" diameter="20" style="display:inline-block;"></mat-spinner>
    </button>
  </div>

  <!-- Bottom spacer so last form fields are not hidden -->
  <div style="height: 24px;"></div>

</div><!-- erfassung-wrap -->
  `,
  styles: [`
    .erfassung-wrap {
      max-width: 560px;
      margin: 0 auto;
      padding: 12px 14px 0;
    }

    /* ── Header ── */
    .step-header {
      margin-bottom: 16px;
    }
    .step-title-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .step-label {
      font-size: 16px;
      font-weight: 700;
      color: var(--brand-text, #0F172A);
      flex: 1;
    }
    .step-label--clickable {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      cursor: pointer;
      user-select: none;
      border-radius: 4px;
      padding: 2px 4px;
      margin-left: -4px;
      transition: background 0.15s;
    }
    .step-label--clickable:hover, .step-label--clickable:focus {
      background: #F1F5F9;
      outline: none;
    }
    .step-label-arrow {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #64748B;
      vertical-align: middle;
    }
    .step-count {
      font-size: 12px;
      color: var(--brand-muted, #64748B);
      white-space: nowrap;
    }

    /* ── Progress dots ── */
    .progress-dots {
      display: flex;
      gap: 6px;
      padding: 0 2px;
    }
    .dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: #CBD5E1;
      cursor: pointer;
      transition: all 0.2s;
    }
    .dot--done { background: #22C55E; }
    .dot--current { background: #3B82F6; width: 20px; border-radius: 4px; }

    /* ── Step body ── */
    .step-body {
      padding-bottom: 8px;
    }

    /* ── Form field ── */
    .ff-full {
      width: 100%;
      display: block;
      margin-bottom: 4px;
    }

    /* ── Collapsible ── */
    .collapsible-trigger {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 4px;
      cursor: pointer;
      color: #3B82F6;
      font-size: 13px;
      font-weight: 600;
      user-select: none;
      border-top: 1px solid #E2E8F0;
      margin-top: 4px;
    }
    .collapsible-trigger mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .collapsible-body {
      padding-top: 4px;
      border-left: 2px solid #DBEAFE;
      padding-left: 10px;
      margin-left: 4px;
    }

    /* ── Review ── */
    .review-section {
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      margin-bottom: 12px;
      overflow: hidden;
    }
    .review-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #F8FAFC;
      padding: 8px 12px;
      border-bottom: 1px solid #E2E8F0;
    }
    .review-section-title {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: #64748B;
    }
    .review-edit-btn { width: 30px; height: 30px; line-height: 30px; }
    .review-edit-btn mat-icon { font-size: 16px; color: #3B82F6; }
    .review-field {
      display: flex;
      justify-content: space-between;
      padding: 6px 12px;
      border-bottom: 1px solid #F1F5F9;
      gap: 8px;
    }
    .review-field:last-child { border-bottom: none; }
    .review-field-label {
      font-size: 12px;
      color: #64748B;
      flex-shrink: 0;
      max-width: 45%;
    }
    .review-field-value {
      font-size: 13px;
      color: #0F172A;
      text-align: right;
      word-break: break-word;
    }

    /* ── Bottom nav ── */
    .bottom-nav {
      display: flex;
      align-items: center;
      padding: 12px 0 16px;
      border-top: 1px solid #E2E8F0;
      margin-top: 8px;
      gap: 8px;
    }
    .nav-spacer { flex: 1; }
    .back-btn {
      border-color: #CBD5E1 !important;
      color: #475569 !important;
      border-radius: 8px !important;
      min-width: 88px;
    }
    .next-btn {
      background-color: #3B82F6 !important;
      color: #fff !important;
      border-radius: 8px !important;
      min-width: 110px;
      font-weight: 600 !important;
    }
    .next-btn:disabled {
      background-color: #93C5FD !important;
    }

    /* ── Loading ── */
    .loading-overlay {
      display: flex;
      justify-content: center;
      padding: 48px 0;
    }

    @media (max-width: 600px) {
      .erfassung-wrap { padding: 8px 10px 0; }
      .step-label { font-size: 15px; }
    }
  `]
})
export class ObjekterfassungComponent implements OnInit {
  private fb      = inject(FormBuilder);
  private api     = inject(ApiService);
  private router  = inject(Router);
  private route   = inject(ActivatedRoute);
  private snack   = inject(MatSnackBar);
  private sheet   = inject(MatBottomSheet);

  steps = STEPS;
  currentStepIndex = 0;
  completedSteps   = new Set<string>();
  openSections     = new Set<string>();
  loading          = false;
  saving           = false;
  isEdit           = false;
  propertyId: number | null = null;

  objektartOptions = [
    'Einfamilienhaus','Mehrfamilienhaus','Eigentumswohnung','Doppelhaushälfte',
    'Reihenhaus','Bungalow','Villa','Gewerbeobjekt','Grundstück','Sonstiges'
  ];

  form!: FormGroup;

  get currentStepDef(): StepDef {
    return STEPS[this.currentStepIndex];
  }

  // ── Review section definitions ─────────────────────────────────────────────
  get reviewSections() {
    return [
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
  }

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
        eigentumers:p.eigentumers,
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

  // ── Bottom-sheet navigator ──────────────────────────────────────────────────
  openNavigator(): void {
    const ref = this.sheet.open(StepNavigatorSheetComponent);
    const instance = ref.instance as StepNavigatorSheetComponent;
    instance.currentStep    = this.currentStepIndex;
    instance.completedSteps = this.completedSteps;
    ref.afterDismissed().subscribe((index: number | undefined) => {
      if (index !== undefined && index !== null) {
        this.goToStep(index);
      }
    });
  }

  // ── Collapsible ─────────────────────────────────────────────────────────────
  toggleSection(key: string): void {
    if (this.openSections.has(key)) {
      this.openSections.delete(key);
    } else {
      this.openSections.add(key);
    }
  }

  // ── Review helpers ──────────────────────────────────────────────────────────
  getFieldValue(groupName: string, key: string): string {
    const val = this.form.get(groupName)?.get(key)?.value;
    if (val === null || val === undefined || val === '') return '';
    return String(val);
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

  private buildRequest(): PropertyRequest {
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
      eigentumers:        n(kt.eigentumers),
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

