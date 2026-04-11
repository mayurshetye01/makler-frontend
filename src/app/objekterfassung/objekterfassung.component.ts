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
import { StepDef, ReviewSection } from '../shared/step-form-shell/step-form.types';
import { StepFormShellComponent, ReviewBlockComponent, AsFormGroupPipe } from '../shared/step-form-shell/step-form-shell.component';
import { CollapsibleSectionComponent } from '../shared/collapsible-section/collapsible-section.component';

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
  templateUrl: './objekterfassung.component.html',
  styleUrl: './objekterfassung.component.scss'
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
    { value: 'ind_Schl_3089', label: 'Hotel Bestand'},
    { value: 'zimmer', label: 'Zimmer' },
    { value: 'haus', label: 'Haus' },
    { value: 'wohnung', label: 'Wohnung' },
    { value: 'grundstueck', label: 'Grundstück' },
    { value: 'buero_praxen', label: 'Büro/Praxen' },
    { value: 'einzelhandel', label: 'Laden/Einzelhandel' },
    { value: 'gastgewerbe', label: 'Gastgewerbe' },
    { value: 'hallen_lager_prod', label: 'Hallen/Lager/Produktion' },
    { value: 'land_und_forstwirtschaft', label: 'Land/Forstwirtschaft' },
    { value: 'freizeitimmbilien_gewerblich', label: 'Freizeitimmobilie (gewerblich)' },
    { value: 'sonstige', label: 'Sonstige' }
  ];

  form!: FormGroup;

  // ── Review section definitions ─────────────────────────────────────────────
  readonly reviewSections: ReviewSection[] = [
      {
        label: 'Basis', stepIndex: 0, group: 'basicInfo',
        fields: [
          { label: 'Straße',    key: 'strasse' },
          { label: 'Hausnummer',key: 'hausnummer' },
          { label: 'PLZ',       key: 'plz' },
          { label: 'Ort',       key: 'ort' },
          { label: 'Objektart', key: 'objektart' },
          { label: 'Termin',    key: 'termin' },
          { label: 'Berater',   key: 'immobilienberater' },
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
           { label: 'Warmwasserversorgung', key: 'warmwasserversorgung' },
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
        strasse:          ['', Validators.required],
        hausnummer:       [null],
        plz:              [null],
        ort:              [null],
        objektart:        [''],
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
       }),
       preis: this.fb.group({
         preisvorstellung: [null],
         stellplatz:       [null],
         einbaukuche:      [null],
         hausgeld:         [null],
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
         warmwasserversorgung:[null],
         boden:              [null],
         fenster:            [null],
         badmitfenster:      [null],
         wc:                 [null],
         aussenstellplatz:   [null],
         innenturen:         [null],
         kuchemitfenster:    [null],
         betreuteswohnen:    [null],
         rollstuhlgerecht:   [null],
         kabelanschluss:     [null],
         glasfaser:          [null],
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
        strasse:          p.strasse,
        hausnummer:       p.hausnummer,
        plz:              p.plz,
        ort:              p.ort,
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
       },
       preis: {
         preisvorstellung: p.preisvorstellung,
         stellplatz:       p.stellplatz,
         einbaukuche:      p.einbaukuche,
         hausgeld:         p.hausgeld,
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
         warmwasserversorgung:p.warmwasserversorgung,
         boden:               p.boden,
         fenster:             p.fenster,
         badmitfenster:       p.badmitfenster,
         wc:                  p.wc,
         aussenstellplatz:    p.aussenstellplatz,
         innenturen:          p.innenturen,
         kuchemitfenster:     p.kuchemitfenster,
         betreuteswohnen:     p.betreuteswohnen,
         rollstuhlgerecht:    p.rollstuhlgerecht,
         kabelanschluss:      p.kabelanschluss,
         glasfaser:           p.glasfaser,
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
    if (bi.get('strasse')?.invalid) {
      this.goToStep(0);
      this.snack.open('Bitte Straße angeben.', 'OK', { duration: 3000, panelClass: 'snack-error' });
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
      strasse:            bi.strasse,
      hausnummer:         s(bi.hausnummer),
      plz:                s(bi.plz),
      ort:                s(bi.ort),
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
       preisvorstellung:   n(pr.preisvorstellung),
       stellplatz:         n(pr.stellplatz),
       einbaukuche:        n(pr.einbaukuche),
       hausgeld:           n(pr.hausgeld),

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
       warmwasserversorgung:s(au.warmwasserversorgung),
       boden:              s(au.boden),
       fenster:            s(au.fenster),
       badmitfenster:      s(au.badmitfenster),
       wc:                 s(au.wc),
       aussenstellplatz:   s(au.aussenstellplatz),
       innenturen:         s(au.innenturen),
       kuchemitfenster:    s(au.kuchemitfenster),
       betreuteswohnen:    s(au.betreuteswohnen),
       rollstuhlgerecht:   s(au.rollstuhlgerecht),
       kabelanschluss:     s(au.kabelanschluss),
       glasfaser:          s(au.glasfaser),
      lage:               s(la.lage),
      infrastruktur:      s(la.infrastruktur),
      verkehr:            s(la.verkehr),
      autobahnauffahrt:   n(la.autobahnauffahrt),
      haltestelle:        n(la.haltestelle),
    };
  }
}

