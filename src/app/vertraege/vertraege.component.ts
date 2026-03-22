import { Component, OnInit, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { trigger, transition, style, animate } from '@angular/animations';

import { StepDef, ReviewSection } from '../shared/step-form.types';
import { StepFormShellComponent, ReviewBlockComponent, AsFormGroupPipe } from '../shared/step-form-shell.component';
import { CollapsibleSectionComponent } from '../shared/collapsible-section.component';
import { ApiService, MaklerVertragResponse, PropertyResponse } from '../core/api.service';

const STEPS: StepDef[] = [
  { key: 'auftraggeber', label: 'Auftraggeber',  icon: 'person' },
  { key: 'objekt',       label: 'Objekt',        icon: 'home' },
  { key: 'vertrag',      label: 'Vertrag',        icon: 'description' },
  { key: 'widerruf',     label: 'Widerruf',       icon: 'assignment_return' },
  { key: 'review',       label: 'Übersicht',      icon: 'checklist' },
];

const REVIEW_SECTIONS: ReviewSection[] = [
  {
    label: 'Auftraggeber', stepIndex: 0, group: 'auftraggeber',
    fields: [
      { label: 'Vor/Zuname',   key: 'vor' },
      { label: 'Straße',       key: 'strasse' },
      { label: 'Postleitzahl', key: 'postleitzahl' },
      { label: 'Ort',          key: 'ort' },
    ]
  },
  {
    label: 'Vertrag', stepIndex: 2, group: 'vertrag',
    fields: [
      { label: 'Verkaufspreis', key: 'angestrebter' },
      { label: 'Laufzeit bis',  key: 'vertragslaufzeit' },
      { label: 'Ort, Datum',    key: 'ortdatum' },
    ]
  },
  {
    label: 'Widerruf', stepIndex: 3, group: 'widerruf',
    fields: [
      { label: 'E-Mail',                key: 'email' },
      { label: 'Name des Verbrauchers', key: 'namedesverbrauchers' },
      { label: 'Bestellt am',           key: 'bestelltam' },
    ]
  },
];

@Component({
  selector: 'app-vertraege',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatSnackBarModule,
    MatProgressSpinnerModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    StepFormShellComponent, ReviewBlockComponent, AsFormGroupPipe,
    CollapsibleSectionComponent,
  ],
  animations: [
    trigger('stepAnim', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(12px)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ],
  template: `
<div class="page-wrap">
  <h1>Maklerverträge</h1>

  <app-step-form-shell
    [steps]="steps"
    [currentStepIndex]="currentStepIndex"
    [completedSteps]="completedSteps"
    [busy]="sending"
    finalLabel="Versenden"
    finalIcon="send"
    (stepChange)="goToStep($event)"
    (back)="back()"
    (next)="next()">

    <!-- STEP 0: Auftraggeber -->
    <ng-container *ngIf="currentStepIndex === 0" [@stepAnim] [formGroup]="form.get('auftraggeber')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Vor/Zuname bzw. Firma des/der Auftraggeber/s *</mat-label>
        <textarea matInput formControlName="vor" rows="2"></textarea>
        <mat-error *ngIf="form.get('auftraggeber.vor')?.hasError('required')">Pflichtfeld</mat-error>
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Geburtsdatum / -ort</mat-label>
        <input matInput formControlName="geburtsdatum">
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Straße, Hausnummer</mat-label>
        <input matInput formControlName="strasse">
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Postleitzahl</mat-label>
        <input matInput formControlName="postleitzahl">
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Ort</mat-label>
        <input matInput formControlName="ort">
      </mat-form-field>
      <app-collapsible-section label="Weitere Angaben">
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Legitimationsdokument, Behörde, Ausweis Nr.</mat-label>
          <input matInput formControlName="legitimationsdokument">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Staatsangehörigkeit</mat-label>
          <input matInput formControlName="staatsangehorigkeit">
        </mat-form-field>
      </app-collapsible-section>
    </ng-container>

    <!-- STEP 1: Objekt -->
    <ng-container *ngIf="currentStepIndex === 1" [@stepAnim] [formGroup]="form.get('objekt')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Objekt auswählen *</mat-label>
        <mat-select formControlName="propertyId">
          <mat-option *ngFor="let p of properties" [value]="p.id">
            {{ p.adresseobjekt }}{{ p.objektart ? ' (' + p.objektart + ')' : '' }}
          </mat-option>
        </mat-select>
        <mat-error *ngIf="form.get('objekt.propertyId')?.hasError('required')">Pflichtfeld</mat-error>
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Objektart</mat-label>
        <input matInput formControlName="objektart">
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Postleitzahl, Straße, Hausnummer</mat-label>
        <input matInput formControlName="hausnummer">
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Grundbuch, Band, Blatt/Flur Nr.</mat-label>
        <input matInput formControlName="grandbuch">
      </mat-form-field>
    </ng-container>

    <!-- STEP 2: Vertrag -->
    <ng-container *ngIf="currentStepIndex === 2" [@stepAnim] [formGroup]="form.get('vertrag')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Angestrebter Verkaufspreis</mat-label>
        <input matInput formControlName="angestrebter">
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Vertragslaufzeit bis</mat-label>
        <input matInput formControlName="vertragslaufzeit">
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Ort, Datum</mat-label>
        <input matInput formControlName="ortdatum">
      </mat-form-field>
      <app-collapsible-section label="Zusätzliche Vereinbarungen">
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Zusätzliche Vereinbarungen</mat-label>
          <textarea matInput formControlName="zusatzliche" rows="3"></textarea>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Anmerkungen (handschriftlich)</mat-label>
          <textarea matInput formControlName="anmerkungen" rows="3"></textarea>
        </mat-form-field>
      </app-collapsible-section>
    </ng-container>

    <!-- STEP 3: Widerruf -->
    <ng-container *ngIf="currentStepIndex === 3" [@stepAnim] [formGroup]="form.get('widerruf')! | asFormGroup">
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>E-Mail Adresse des Verkäufers *</mat-label>
        <input matInput formControlName="email" type="email">
        <mat-error *ngIf="form.get('widerruf.email')?.hasError('required')">Pflichtfeld</mat-error>
        <mat-error *ngIf="form.get('widerruf.email')?.hasError('email')">Ungültige E-Mail-Adresse</mat-error>
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Bestellt am</mat-label>
        <input matInput formControlName="bestelltam">
      </mat-form-field>
      <mat-form-field appearance="outline" class="ff-full">
        <mat-label>Name des Verbrauchers</mat-label>
        <input matInput formControlName="namedesverbrauchers">
      </mat-form-field>
      <app-collapsible-section label="Verbraucheranschrift &amp; Pflichtangaben">
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Anschrift des Verbrauchers</mat-label>
          <textarea matInput formControlName="anschriftdesverbrauchers" rows="2"></textarea>
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Eintragung im Handelsregister</mat-label>
          <input matInput formControlName="eintragung">
        </mat-form-field>
        <mat-form-field appearance="outline" class="ff-full">
          <mat-label>Berufshaftpflichtversicherung</mat-label>
          <input matInput formControlName="berufshaftpflichtversicherung">
        </mat-form-field>
      </app-collapsible-section>
    </ng-container>

    <!-- STEP 4: Übersicht -->
    <ng-container *ngIf="currentStepIndex === 4">
      <app-review-block
        *ngFor="let s of reviewSections"
        [section]="s"
        [form]="form"
        (editStep)="goToStep($event)">
      </app-review-block>
      <!-- Objekt row (uses a property lookup, not a form group path) -->
      <div class="review-section">
        <div class="review-section-header">
          <span class="review-section-title">Objekt (gewählt)</span>
          <button mat-icon-button class="review-edit-btn" (click)="goToStep(1)">
            <mat-icon>edit</mat-icon>
          </button>
        </div>
        <div class="review-field">
          <span class="review-field-label">Objekt</span>
          <span class="review-field-value">{{ selectedPropertyLabel() }}</span>
        </div>
      </div>
    </ng-container>

  </app-step-form-shell>

  <div style="height:32px"></div>

  <!-- Versendete Verträge -->
  <div class="list-section">
    <h2>Versendete Verträge</h2>
    <div class="table-scroll-wrapper">
      <table mat-table [dataSource]="dataSource" matSort class="full-width">
        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>ID</th>
          <td mat-cell *matCellDef="let row">{{ row.id }}</td>
        </ng-container>
        <ng-container matColumnDef="vor">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Verkäufer</th>
          <td mat-cell *matCellDef="let row">{{ row.vor }}</td>
        </ng-container>
        <ng-container matColumnDef="propertyAddress">
          <th mat-header-cell *matHeaderCellDef>Objekt</th>
          <td mat-cell *matCellDef="let row">{{ row.propertyAddress }}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
          <td mat-cell *matCellDef="let row">
            <span class="status-chip status-chip-{{ row.status }}">{{ statusLabel(row.status) }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="createdAt">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Erstellt am</th>
          <td mat-cell *matCellDef="let row">{{ row.createdAt | date:'dd.MM.yyyy HH:mm' }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Aktionen</th>
          <td mat-cell *matCellDef="let row">
            <button mat-icon-button disabled title="Details (demnächst)">
              <mat-icon>visibility</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let row; columns: columns;"></tr>
        <tr class="mat-row" *matNoDataRow>
          <td class="mat-cell" [attr.colspan]="columns.length" style="padding:16px;color:#888;text-align:center;">
            Noch keine Einträge vorhanden.
          </td>
        </tr>
      </table>
    </div>
    <mat-paginator [pageSize]="10" [pageSizeOptions]="[5,10,25]" showFirstLastButtons></mat-paginator>
  </div>
</div>
  `,
  styles: [`
    .page-wrap { padding: 0 16px; max-width: 1100px; margin: 20px auto; }
    h1 { font-size: 22px; font-weight: 700; color: #0F172A; margin-bottom: 16px; }
    .ff-full { width: 100%; display: block; margin-bottom: 4px; }

    /* Review block used inline for Objekt row */
    .review-section { border: 1px solid #E2E8F0; border-radius: 8px; margin-bottom: 12px; overflow: hidden; }
    .review-section-header {
      display: flex; align-items: center; justify-content: space-between;
      background: #F8FAFC; padding: 8px 12px; border-bottom: 1px solid #E2E8F0;
    }
    .review-section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: #64748B; }
    .review-edit-btn { width: 30px; height: 30px; line-height: 30px; }
    .review-edit-btn mat-icon { font-size: 16px; color: #3B82F6; }
    .review-field { display: flex; justify-content: space-between; padding: 6px 12px; gap: 8px; }
    .review-field-label { font-size: 12px; color: #64748B; flex-shrink: 0; max-width: 45%; }
    .review-field-value { font-size: 13px; color: #0F172A; text-align: right; word-break: break-word; }

    /* List */
    .list-section { margin-top: 8px; }
    .list-section h2 { font-size: 16px; font-weight: 700; color: #0F172A; margin-bottom: 10px; }
    .full-width { width: 100%; }
    .table-scroll-wrapper { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; border-radius: 10px; border: 1px solid #E2E8F0; }

    /* Status chips */
    .status-chip { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; }
    .status-chip-PENDING  { background: #fff3cd; color: #856404; }
    .status-chip-SIGNED   { background: #d1e7dd; color: #0f5132; }
    .status-chip-DECLINED { background: #f8d7da; color: #842029; }
    .status-chip-DRAFT    { background: #e2e3e5; color: #41464b; }
    .status-chip-SYNCED_TO_ONOFFICE { background: #DBEAFE; color: #1D4ED8; }
  `]
})
export class VertraegeComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private api   = inject(ApiService);
  private snack = inject(MatSnackBar);

  steps            = STEPS;
  reviewSections   = REVIEW_SECTIONS;
  currentStepIndex = 0;
  completedSteps   = new Set<string>();
  sending          = false;

  properties: PropertyResponse[] = [];
  columns    = ['id', 'vor', 'propertyAddress', 'status', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<MaklerVertragResponse>([]);

  @ViewChild(MatSort)      set sort(s: MatSort)           { this.dataSource.sort = s; }
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) { this.dataSource.paginator = p; }

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      auftraggeber: this.fb.group({
        vor:                   ['', Validators.required],
        geburtsdatum:          [''],
        strasse:               [''],
        postleitzahl:          [''],
        ort:                   [''],
        legitimationsdokument: [''],
        staatsangehorigkeit:   [''],
      }),
      objekt: this.fb.group({
        propertyId: [null as number | null, Validators.required],
        objektart:  [''],
        hausnummer: [''],
        grandbuch:  [''],
      }),
      vertrag: this.fb.group({
        angestrebter:     [''],
        vertragslaufzeit: [''],
        ortdatum:         [''],
        zusatzliche:      [''],
        anmerkungen:      [''],
      }),
      widerruf: this.fb.group({
        email:                        ['', [Validators.required, Validators.email]],
        bestelltam:                   [''],
        namedesverbrauchers:          [''],
        anschriftdesverbrauchers:     [''],
        eintragung:                   [''],
        berufshaftpflichtversicherung:[''],
      }),
    });

    this.api.getProperties().subscribe({ next: p => this.properties = p });
    this.loadVertraege();
  }

  loadVertraege(): void {
    this.api.getVertraege().subscribe({ next: v => this.dataSource.data = v });
  }

  selectedPropertyLabel(): string {
    const id = this.form.get('objekt.propertyId')?.value;
    if (!id) return '—';
    const p = this.properties.find(x => x.id === id);
    return p ? `${p.adresseobjekt}${p.objektart ? ' (' + p.objektart + ')' : ''}` : String(id);
  }

  next(): void {
    if (this.currentStepIndex === STEPS.length - 1) { this.send(); return; }
    this.completedSteps = new Set(this.completedSteps).add(STEPS[this.currentStepIndex].key);
    this.currentStepIndex++;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  back(): void {
    if (this.currentStepIndex > 0) {
      this.currentStepIndex--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  goToStep(i: number): void {
    this.currentStepIndex = i;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  send(): void {
    if (this.form.get('auftraggeber.vor')?.invalid) {
      this.goToStep(0);
      this.snack.open('Bitte Vor/Zuname angeben.', 'OK', { duration: 3000, panelClass: 'snack-error' });
      return;
    }
    if (this.form.get('objekt.propertyId')?.invalid) {
      this.goToStep(1);
      this.snack.open('Bitte ein Objekt auswählen.', 'OK', { duration: 3000, panelClass: 'snack-error' });
      return;
    }
    if (this.form.get('widerruf.email')?.invalid) {
      this.goToStep(3);
      this.snack.open('Bitte eine gültige E-Mail-Adresse angeben.', 'OK', { duration: 3000, panelClass: 'snack-error' });
      return;
    }

    this.sending = true;
    const s = (v: any): string | null => (v !== null && v !== undefined && v !== '') ? String(v) : null;
    const a = this.form.get('auftraggeber')!.value;
    const o = this.form.get('objekt')!.value;
    const v = this.form.get('vertrag')!.value;
    const w = this.form.get('widerruf')!.value;

    this.api.sendVertrag({
      propertyId:                    o.propertyId,
      vor:                           a.vor,
      strasse:                       s(a.strasse),
      postleitzahl:                  s(a.postleitzahl),
      ort:                           s(a.ort),
      legitimationsdokument:         s(a.legitimationsdokument),
      geburtsdatum:                  s(a.geburtsdatum),
      staatsangehorigkeit:           s(a.staatsangehorigkeit),
      objektart:                     s(o.objektart),
      grandbuch:                     s(o.grandbuch),
      hausnummer:                    s(o.hausnummer),
      angestrebter:                  s(v.angestrebter),
      vertragslaufzeit:              s(v.vertragslaufzeit),
      zusatzliche:                   s(v.zusatzliche),
      anmerkungen:                   s(v.anmerkungen),
      ortdatum:                      s(v.ortdatum),
      email:                         w.email,
      bestelltam:                    s(w.bestelltam),
      namedesverbrauchers:           s(w.namedesverbrauchers),
      anschriftdesverbrauchers:      s(w.anschriftdesverbrauchers),
      eintragung:                    s(w.eintragung),
      berufshaftpflichtversicherung: s(w.berufshaftpflichtversicherung),
    }).subscribe({
      next: (res) => {
        this.sending = false;
        this.snack.open(`Maklervertrag als PDF an ${res.email} versendet.`, 'OK', { duration: 6000, panelClass: ['snack-success'] });
        this.form.reset();
        this.currentStepIndex = 0;
        this.completedSteps = new Set();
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
      PENDING: 'Ausstehend', SIGNED: 'Unterzeichnet', DECLINED: 'Abgelehnt', DRAFT: 'Entwurf'
    };
    return map[status] ?? status;
  }
}

