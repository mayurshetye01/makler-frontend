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
import {
  OBJEKTART_OPTIONS,
  OBJEKTTYP_OPTIONS,
  NUTZUNGSART_OPTIONS,
  LAND_OPTIONS,
  IMMOBILIENHERKUNFT_OPTIONS,
  BAUWEISE_OPTIONS,
  ZUSTAND_OPTIONS,
  UNTERKELLERT_OPTIONS,
  FAHRSTUHL_OPTIONS,
  HEIZUNGSART_OPTIONS,
  ENERGIEAUSWEISTYP_OPTIONS,
  ENERGIETRAEGER_OPTIONS,
  ENERGY_CLASS_OPTIONS,
} from '../shared/property-options';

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

  /** Display strings for currency-formatted price inputs (raw numbers live in the form controls). */
  priceDisplay: Record<string, string> = {
    kaufpreis:            '',
    hausgeld:             '',
    preisInklStellplatz:  '',
    preisInklEinbaukueche:'',
  };

  // ── Expose imported option arrays to the template ──────────────────────────
  readonly objektartOptions         = OBJEKTART_OPTIONS;
  readonly nutzungsartOptions       = NUTZUNGSART_OPTIONS;
  readonly landOptions              = LAND_OPTIONS;
  readonly immobilienherkunftOptions= IMMOBILIENHERKUNFT_OPTIONS;
  readonly bauweiseOptions          = BAUWEISE_OPTIONS;
  readonly zustandOptions           = ZUSTAND_OPTIONS;
  readonly unterkellertOptions      = UNTERKELLERT_OPTIONS;
  readonly fahrstuhlOptions         = FAHRSTUHL_OPTIONS;
  readonly heizungsartOptions       = HEIZUNGSART_OPTIONS;
  readonly energieausweistypOptions = ENERGIEAUSWEISTYP_OPTIONS;
  readonly energietraegerOptions    = ENERGIETRAEGER_OPTIONS;
  readonly energyClassOptions       = ENERGY_CLASS_OPTIONS;

  form!: FormGroup;

  // ── Review section definitions ─────────────────────────────────────────────
  readonly reviewSections: ReviewSection[] = [
    {
      label: 'Basis', stepIndex: 0, group: 'basicInfo',
      fields: [
        { label: 'Straße',           key: 'strasse' },
        { label: 'Hausnummer',       key: 'hausnummer' },
        { label: 'PLZ',              key: 'plz' },
        { label: 'Ort',              key: 'ort' },
        // { label: 'Land',             key: 'land',               options: LAND_OPTIONS },
        { label: 'Objektart',        key: 'objektart',          options: OBJEKTART_OPTIONS },
        { label: 'Nutzungsart',      key: 'nutzungsart',        options: NUTZUNGSART_OPTIONS },
        { label: 'Bezug möglich ab', key: 'verfuegbarAb' },
        { label: 'Herkunft',         key: 'immobilienherkunft', options: IMMOBILIENHERKUNFT_OPTIONS },
        { label: 'Termin',           key: 'termin' },
        { label: 'Berater',          key: 'immobilienberater' },
      ]
    },
    {
      label: 'Kontakt', stepIndex: 1, group: 'kontakt',
      fields: [
        { label: 'Eigentümer',        key: 'eigentuemer' },
        { label: 'Anzahl Eigentümer', key: 'anzahlEigentuemer' },
        { label: 'Telefon',           key: 'telefon' },
        { label: 'E-Mail',            key: 'email' },
      ]
    },
    {
      label: 'Größen', stepIndex: 2, group: 'groessen',
      fields: [
        { label: 'Wohnfläche',    key: 'wohnflaeche' },
        { label: 'Gesamtfläche',  key: 'gesamtflaeche' },
        { label: 'Zimmer',        key: 'anzahlZimmer' },
        { label: 'Schlafzimmer',  key: 'anzahlSchlafzimmer' },
        { label: 'Badezimmer',    key: 'anzahlBadezimmer' },
        { label: 'sep. WC',       key: 'anzahlSepWc' },
        { label: 'Balkone',       key: 'anzahlBalkone' },
        { label: 'Terrassen',     key: 'anzahlTerrassen' },
        { label: 'Etage',         key: 'etage' },
        { label: 'Etagenzahl',    key: 'etagenZahl' },
        { label: 'Wohneinheiten', key: 'anzahlWohneinheiten' },
      ]
    },
    {
      label: 'Preis', stepIndex: 3, group: 'preis',
      fields: [
        { label: 'Kaufpreis',               key: 'kaufpreis' },
        { label: 'Hausgeld',                key: 'hausgeld' },
        { label: 'Preis inkl. Stellplatz',  key: 'preisInklStellplatz' },
        { label: 'Preis inkl. Einbauküche', key: 'preisInklEinbaukueche' },
      ]
    },
    {
      label: 'Gebäude', stepIndex: 4, group: 'gebaude',
      fields: [
        { label: 'Baujahr',       key: 'baujahr' },
        { label: 'Zustand',       key: 'zustand',          options: ZUSTAND_OPTIONS },
        { label: 'Fahrstuhl',     key: 'fahrstuhl',        options: FAHRSTUHL_OPTIONS },
        { label: 'Unterkellert',  key: 'unterkellert',     options: UNTERKELLERT_OPTIONS },
        { label: 'Energieausweis',key: 'energieausweistyp',options: ENERGIEAUSWEISTYP_OPTIONS },
        { label: 'Energieträger', key: 'energietraeger',   options: ENERGIETRAEGER_OPTIONS },
        { label: 'Energieklasse', key: 'energyClass',      options: ENERGY_CLASS_OPTIONS },
      ]
    },
    {
      label: 'Ausstattung', stepIndex: 5, group: 'ausstattung',
      fields: [
        { label: 'Heizungsart',          key: 'heizungsart', options: HEIZUNGSART_OPTIONS },
        { label: 'Warmwasser enthalten', key: 'warmwasserEnthalten' },
        { label: 'Wintergarten',         key: 'wintergarten' },
        { label: 'Boden',                key: 'boden' },
        { label: 'Sauna',                key: 'sauna' },
        { label: 'Kamin',                key: 'kamin' },
        { label: 'Kabel/Sat-TV',         key: 'kabelSatTv' },
      ]
    },
    {
      label: 'Lage', stepIndex: 6, group: 'lage',
      fields: [
        { label: 'Lage',          key: 'lage' },
        { label: 'Infrastruktur', key: 'infrastruktur' },
        { label: 'Verkehr',       key: 'verkehr' },
      ]
    }
  ];

  ngOnInit(): void {
    this.buildForm();
    this.syncPriceDisplay();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit     = true;
      this.propertyId = +idParam;
      this.loading    = true;
      this.api.getProperty(this.propertyId).subscribe({
        next: p => { this.patchForm(p); this.loading = false; },
        error: ()  => { this.loading = false; }
      });
    }
  }

  // ── Helper ─────────────────────────────────────────────────────────────────
  getObjekttypOptions(): { value: string; label: string }[] {
    const art = this.form.get('basicInfo.objektart')?.value as string | null;
    return (art && art in OBJEKTTYP_OPTIONS)
      ? OBJEKTTYP_OPTIONS[art as keyof typeof OBJEKTTYP_OPTIONS]
      : [];
  }

  // ── Form builder ────────────────────────────────────────────────────────────
  private buildForm(): void {
    this.form = this.fb.group({
      basicInfo: this.fb.group({
        strasse:             ['', Validators.required],
        hausnummer:          [null],
        plz:                 [null],
        ort:                 [null],
        land:                [null],
        objektart:           [''],
        objekttyp:           [null],
        nutzungsart:         [null],
        immobilienherkunft:  [null],
        termin:              [null],
        immobilienberater:   [null],
        verwaltung:          [null],
        bereitsVermarktet:   [false],
        gewerblicheNutzung:  [false],
        denkmalgeschuetzt:   [false],
        verfuegbarAb:        [null],
        fototerminAbsprache: [null],
      }),
      kontakt: this.fb.group({
        eigentuemer:      [null],
        telefon:          [null],
        email:            [null],
        anzahlEigentuemer:[null],
      }),
      groessen: this.fb.group({
        gesamtflaeche:      [null],
        wohnflaeche:        [null],
        anzahlZimmer:       [null],
        anzahlSchlafzimmer: [null],
        anzahlSepWc:        [null],
        anzahlTerrassen:    [null],
        nutzflaeche:        [null],
        teilbarAb:          [null],
        etage:              [null],
        etagenZahl:         [null],
        anzahlWohneinheiten:[null],
        anzahlBalkone:      [null],
        anzahlBadezimmer:   [null],
      }),
      preis: this.fb.group({
        kaufpreis:            [null],
        preisInklStellplatz:  [null],
        preisInklEinbaukueche:[null],
        hausgeld:             [null],
      }),
      gebaude: this.fb.group({
        baujahr:                 [null],
        bauweise:                [null],
        zustand:                 [null],
        aussenfassade:           [null],
        waermedaemmung:          [null],
        baustil:                 [null],
        fahrstuhl:               [null],
        unterkellert:            [null],
        elektrikausbaujahr:      [null],
        fiSchalter:              [null],
        garage:                  [null],
        gemeinschaftlicheNutzung:[null],
        erbbaurecht:             [false],
        energieausweistyp:       [null],
        energieausweisGueltigBis:[null],
        energieausweisBaujahr:   [null],
        energietraeger:          [null],
        energyClass:             [null],
        endenergiebedarf:        [null],
      }),
      ausstattung: this.fb.group({
        heizungsart:         [null],
        warmwasserversorgung:[null],
        wintergarten:        [false],
        warmwasserEnthalten: [false],
        fenster:             [null],
        boden:               [null],
        badmitfenster:       [false],
        kuchemitfenster:     [false],
        wc:                  [null],
        aussenstellplatz:    [null],
        innenturen:          [null],
        rollstuhlgerecht:    [false],
        betreuteswohnen:     [false],
        kabelanschluss:      [false],
        glasfaser:           [false],
        kabelSatTv:          [false],
        sauna:               [false],
        kamin:               [false],
      }),
      lage: this.fb.group({
        lage:            [null],
        infrastruktur:   [null],
        verkehr:         [null],
        autobahnauffahrt:[null],
        haltestelle:     [null],
      }),
    });
  }

  // ── Patch form from API response ────────────────────────────────────────────
  private patchForm(p: any): void {
    this.form.patchValue({
      basicInfo: {
        strasse:             p.strasse,
        hausnummer:          p.hausnummer,
        plz:                 p.plz,
        ort:                 p.ort,
        land:                p.land,
        objektart:           p.objektart,
        objekttyp:           p.objekttyp,
        nutzungsart:         p.nutzungsart,
        immobilienherkunft:  p.immobilienherkunft,
        termin:              p.termin,
        immobilienberater:   p.immobilienberater,
        verwaltung:          p.verwaltung,
        bereitsVermarktet:   p.bereitsVermarktet  ?? false,
        gewerblicheNutzung:  p.gewerblicheNutzung ?? false,
        denkmalgeschuetzt:   p.denkmalgeschuetzt  ?? false,
        verfuegbarAb:        p.verfuegbarAb,
        fototerminAbsprache: p.fototerminAbsprache,
      },
      kontakt: {
        eigentuemer:      p.eigentuemer,
        telefon:          p.telefon,
        email:            p.email,
        anzahlEigentuemer:p.anzahlEigentuemer,
      },
      groessen: {
        gesamtflaeche:      p.gesamtflaeche,
        wohnflaeche:        p.wohnflaeche,
        anzahlZimmer:       p.anzahlZimmer,
        anzahlSchlafzimmer: p.anzahlSchlafzimmer,
        anzahlSepWc:        p.anzahlSepWc,
        anzahlTerrassen:    p.anzahlTerrassen,
        nutzflaeche:        p.nutzflaeche,
        teilbarAb:          p.teilbarAb,
        etage:              p.etage,
        etagenZahl:         p.etagenZahl,
        anzahlWohneinheiten:p.anzahlWohneinheiten,
        anzahlBalkone:      p.anzahlBalkone,
        anzahlBadezimmer:   p.anzahlBadezimmer,
      },
      preis: {
        kaufpreis:            p.kaufpreis,
        preisInklStellplatz:  p.preisInklStellplatz,
        preisInklEinbaukueche:p.preisInklEinbaukueche,
        hausgeld:             p.hausgeld,
      },
      gebaude: {
        baujahr:                 p.baujahr,
        bauweise:                p.bauweise,
        zustand:                 p.zustand,
        aussenfassade:           p.aussenfassade,
        waermedaemmung:          p.waermedaemmung,
        baustil:                 p.baustil,
        fahrstuhl:               p.fahrstuhl,
        unterkellert:            p.unterkellert,
        elektrikausbaujahr:      p.elektrikausbaujahr,
        fiSchalter:              p.fiSchalter,
        garage:                  p.garage,
        gemeinschaftlicheNutzung:p.gemeinschaftlicheNutzung,
        erbbaurecht:             p.erbbaurecht ?? false,
        energieausweistyp:       p.energieausweistyp,
        energieausweisGueltigBis:p.energieausweisGueltigBis,
        energieausweisBaujahr:   p.energieausweisBaujahr,
        energietraeger:          p.energietraeger,
        energyClass:             p.energyClass,
        endenergiebedarf:        p.endenergiebedarf,
      },
      ausstattung: {
        heizungsart:         p.heizungsart,
        warmwasserversorgung:p.warmwasserversorgung,
        wintergarten:        p.wintergarten        ?? false,
        warmwasserEnthalten: p.warmwasserEnthalten  ?? false,
        fenster:             p.fenster,
        boden:               p.boden,
        badmitfenster:       p.badmitfenster        ?? false,
        kuchemitfenster:     p.kuchemitfenster      ?? false,
        wc:                  p.wc,
        aussenstellplatz:    p.aussenstellplatz,
        innenturen:          p.innenturen,
        rollstuhlgerecht:    p.rollstuhlgerecht     ?? false,
        betreuteswohnen:     p.betreuteswohnen      ?? false,
        kabelanschluss:      p.kabelanschluss       ?? false,
        glasfaser:           p.glasfaser            ?? false,
        kabelSatTv:          p.kabelSatTv           ?? false,
        sauna:               p.sauna                ?? false,
        kamin:               p.kamin                ?? false,
      },
      lage: {
        lage:            p.lage,
        infrastruktur:   p.infrastruktur,
        verkehr:         p.verkehr,
        autobahnauffahrt:p.autobahnauffahrt,
        haltestelle:     p.haltestelle,
      },
    });
    this.syncPriceDisplay();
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
    const v  = this.form.value;
    const bi = v.basicInfo;
    const kt = v.kontakt;
    const gr = v.groessen;
    const pr = v.preis;
    const gb = v.gebaude;
    const au = v.ausstattung;
    const la = v.lage;

    const n = (val: any): number | null =>
      (val !== null && val !== '' && val !== undefined) ? +val : null;
    const s = (val: any): string | null =>
      (val !== null && val !== '' && val !== undefined) ? String(val) : null;
    const b = (val: any): boolean | null =>
      (val === null || val === undefined) ? null : Boolean(val);

    return {
      strasse:                 bi.strasse,
      hausnummer:              s(bi.hausnummer),
      plz:                     s(bi.plz),
      ort:                     s(bi.ort),
      land:                    s(bi.land),
      objektart:               s(bi.objektart),
      objekttyp:               s(bi.objekttyp),
      nutzungsart:             s(bi.nutzungsart),
      immobilienherkunft:      s(bi.immobilienherkunft),
      termin:                  s(bi.termin),
      immobilienberater:       s(bi.immobilienberater),
      verwaltung:              s(bi.verwaltung),
      bereitsVermarktet:       b(bi.bereitsVermarktet),
      gewerblicheNutzung:      b(bi.gewerblicheNutzung),
      denkmalgeschuetzt:       b(bi.denkmalgeschuetzt),
      verfuegbarAb:            s(bi.verfuegbarAb),
      fototerminAbsprache:     s(bi.fototerminAbsprache),
      eigentuemer:             s(kt.eigentuemer),
      telefon:                 s(kt.telefon),
      email:                   s(kt.email),
      anzahlEigentuemer:       n(kt.anzahlEigentuemer),
      gesamtflaeche:           n(gr.gesamtflaeche),
      wohnflaeche:             n(gr.wohnflaeche),
      anzahlZimmer:            n(gr.anzahlZimmer),
      anzahlSchlafzimmer:      n(gr.anzahlSchlafzimmer),
      anzahlSepWc:             n(gr.anzahlSepWc),
      anzahlTerrassen:         n(gr.anzahlTerrassen),
      nutzflaeche:             n(gr.nutzflaeche),
      teilbarAb:               n(gr.teilbarAb),
      etage:                   n(gr.etage),
      etagenZahl:              n(gr.etagenZahl),
      anzahlWohneinheiten:     n(gr.anzahlWohneinheiten),
      anzahlBalkone:           n(gr.anzahlBalkone),
      anzahlBadezimmer:        n(gr.anzahlBadezimmer),
      kaufpreis:               n(pr.kaufpreis),
      preisInklStellplatz:     n(pr.preisInklStellplatz),
      preisInklEinbaukueche:   n(pr.preisInklEinbaukueche),
      hausgeld:                n(pr.hausgeld),
      baujahr:                 n(gb.baujahr),
      bauweise:                s(gb.bauweise),
      zustand:                 s(gb.zustand),
      aussenfassade:           s(gb.aussenfassade),
      waermedaemmung:          s(gb.waermedaemmung),
      baustil:                 s(gb.baustil),
      fahrstuhl:               s(gb.fahrstuhl),
      unterkellert:            s(gb.unterkellert),
      elektrikausbaujahr:      n(gb.elektrikausbaujahr),
      fiSchalter:              s(gb.fiSchalter),
      garage:                  s(gb.garage),
      gemeinschaftlicheNutzung:s(gb.gemeinschaftlicheNutzung),
      erbbaurecht:             b(gb.erbbaurecht),
      energieausweistyp:       s(gb.energieausweistyp),
      energieausweisGueltigBis:s(gb.energieausweisGueltigBis),
      energieausweisBaujahr:   n(gb.energieausweisBaujahr),
      energietraeger:          s(gb.energietraeger),
      energyClass:             s(gb.energyClass),
      endenergiebedarf:        n(gb.endenergiebedarf),
      heizungsart:             s(au.heizungsart),
      warmwasserversorgung:    s(au.warmwasserversorgung),
      wintergarten:            b(au.wintergarten),
      warmwasserEnthalten:     b(au.warmwasserEnthalten),
      fenster:                 s(au.fenster),
      boden:                   s(au.boden),
      badmitfenster:           b(au.badmitfenster),
      kuchemitfenster:         b(au.kuchemitfenster),
      wc:                      s(au.wc),
      aussenstellplatz:        s(au.aussenstellplatz),
      innenturen:              s(au.innenturen),
      rollstuhlgerecht:        b(au.rollstuhlgerecht),
      betreuteswohnen:         b(au.betreuteswohnen),
      kabelanschluss:          b(au.kabelanschluss),
      glasfaser:               b(au.glasfaser),
      kabelSatTv:              b(au.kabelSatTv),
      sauna:                   b(au.sauna),
      kamin:                   b(au.kamin),
      lage:                    s(la.lage),
      infrastruktur:           s(la.infrastruktur),
      verkehr:                 s(la.verkehr),
      autobahnauffahrt:        n(la.autobahnauffahrt),
      haltestelle:             n(la.haltestelle),
    };
  }

  // ── Currency formatting ─────────────────────────────────────────────────────

  formatEuro(value: number | null | undefined): string {
    if (value == null) return '';
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value);
  }

  private parseEuro(text: string): number | null {
    if (!text?.trim()) return null;
    // de-DE format: thousands separator = ".", decimal separator = ","
    const cleaned = text
      .replace(/[€\s\u00a0]/g, '') // remove € sign, spaces, non-breaking spaces
      .replace(/\./g, '')           // remove thousands dots
      .replace(',', '.');           // convert decimal comma to JS dot
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? null : Math.round(parsed);
  }

  private syncPriceDisplay(): void {
    const pr = this.form.get('preis')!;
    this.priceDisplay['kaufpreis']             = this.formatEuro(pr.get('kaufpreis')?.value);
    this.priceDisplay['hausgeld']              = this.formatEuro(pr.get('hausgeld')?.value);
    this.priceDisplay['preisInklStellplatz']   = this.formatEuro(pr.get('preisInklStellplatz')?.value);
    this.priceDisplay['preisInklEinbaukueche'] = this.formatEuro(pr.get('preisInklEinbaukueche')?.value);
  }

  onPriceFocus(formPath: string, displayKey: string, event: FocusEvent): void {
    const raw = this.form.get(formPath)?.value;
    const str = raw != null ? String(raw) : '';
    this.priceDisplay[displayKey] = str;
    (event.target as HTMLInputElement).value = str;
  }

  onPriceBlur(formPath: string, displayKey: string, event: FocusEvent): void {
    const text = (event.target as HTMLInputElement).value;
    const parsed = this.parseEuro(text);
    this.form.get(formPath)?.setValue(parsed, { emitEvent: false });
    const formatted = this.formatEuro(parsed);
    this.priceDisplay[displayKey] = formatted;
    (event.target as HTMLInputElement).value = formatted;
  }
}
