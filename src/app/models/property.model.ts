export interface Property {
  // ── Server-assigned (null/absent on request) ─────────────────────────
  id?: number;
  status?: string;
  onOfficeId?: string | null;
  createdAt?: string;
  updatedAt?: string;

  // ── Agent / appointment ───────────────────────────────────────────────
  termin?: string | null;
  immobilienberater?: string | null;
  herkunft?: string | null;

  // ── Owner contact ─────────────────────────────────────────────────────
  name1?: string | null;
  adresseobjekt: string;
  telefon1?: string | null;
  email?: string | null;
  anzahlEigentuemer?: number | null;
  verwaltung?: string | null;
  wurdedieimmobilie?: string | null;
  liegtbereits?: string | null;

  // ── Pricing ───────────────────────────────────────────────────────────
  preisvorstellung?: number | null;
  stellplatz?: number | null;
  einbaukuche?: number | null;

  // ── Object type & basic facts ─────────────────────────────────────────
  objektart?: string | null;
  baujahr?: number | null;
  wohnflache?: number | null;
  anzahizimmer?: number | null;
  nutzflache?: number | null;
  denkmalschutz?: string | null;
  nutzungsart?: string | null;
  grundstuckgrosse?: number | null;
  bezugmoglichab?: string | null;

  // ── Construction ──────────────────────────────────────────────────────
  bauweise?: string | null;
  aussenfassade?: string | null;
  warmedammung?: string | null;
  baustil?: string | null;
  keller?: string | null;

  // ── Condition ─────────────────────────────────────────────────────────
  zustand?: string | null;
  elektrikausbaujahr?: number | null;

  // ── Unit details ──────────────────────────────────────────────────────
  balkonanzahl?: number | null;
  fischalter?: string | null;
  etage?: number | null;
  etagenzahigesamt?: number | null;
  anzahiwohneinheiten?: number | null;
  wohneinheiten?: string | null;
  personenuafzug?: string | null;
  garage?: string | null;
  gemeinschaftliche?: string | null;
  erbbaurecht?: string | null;

  // ── Heating & energy ─────────────────────────────────────────────────
  heizung?: string | null;
  befeuereng?: string | null;
  warmwasserversorgung?: string | null;

  // ── Interior ──────────────────────────────────────────────────────────
  badmitfenster?: string | null;
  anzahlbadezimmer?: number | null;
  wc?: string | null;
  aussenstellplatz?: string | null;
  boden?: string | null;
  fenster?: string | null;
  innenturen?: string | null;
  kuchemitfenster?: string | null;

  // ── Accessibility ─────────────────────────────────────────────────────
  betreuteswohnen?: string | null;
  seniorengerechtes?: string | null;
  rollstuhlgerecht?: string | null;
  kabelanschluss?: string | null;
  teilung?: string | null;

  // ── Location ──────────────────────────────────────────────────────────
  lage?: string | null;
  infrastruktur?: string | null;
  verkehr?: string | null;
  autobahnauffahrt?: number | null;
  haltestelle?: number | null;
  absprachemitihnen?: string | null;
}

