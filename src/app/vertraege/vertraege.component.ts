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

import { StepDef, ReviewSection } from '../shared/step-form-shell/step-form.types';
import { StepFormShellComponent, ReviewBlockComponent, AsFormGroupPipe } from '../shared/step-form-shell/step-form-shell.component';
import { CollapsibleSectionComponent } from '../shared/collapsible-section/collapsible-section.component';
import { ApiService } from '../core/api.service';
import { Property } from '../models/property.model';
import { MaklerVertrag } from '../models/makler-vertrag.model';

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
  templateUrl: './vertraege.component.html',
  styleUrls: ['./vertraege.component.scss']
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

  properties: Property[] = [];
  columns    = ['id', 'vor', 'propertyAddress', 'status', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<MaklerVertrag>([]);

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
      DRAFT:    'Entwurf',
      SENT:     'Versendet',
      SIGNED:   'Unterzeichnet',
      DECLINED: 'Abgelehnt',
    };
    return map[status] ?? status;
  }
}

