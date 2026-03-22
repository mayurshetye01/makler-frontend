export interface MaklerVertrag {
  // ── Server-assigned (null/absent on request) ─────────────────────────
  id?: number;
  propertyAddress?: string;
  status?: string;
  createdAt?: string;

  // ── Required on request ───────────────────────────────────────────────
  propertyId: number;
  vor: string;
  email: string;

  // ── Auftraggeber ──────────────────────────────────────────────────────
  strasse?: string | null;
  postleitzahl?: string | null;
  ort?: string | null;
  legitimationsdokument?: string | null;
  geburtsdatum?: string | null;
  staatsangehorigkeit?: string | null;

  // ── Object details in contract ────────────────────────────────────────
  objektart?: string | null;
  grandbuch?: string | null;
  hausnummer?: string | null;

  // ── Commercial terms ──────────────────────────────────────────────────
  angestrebter?: string | null;
  vertragslaufzeit?: string | null;

  // ── Additional clauses ────────────────────────────────────────────────
  zusatzliche?: string | null;
  anmerkungen?: string | null;

  // ── Signature metadata ────────────────────────────────────────────────
  ortdatum?: string | null;

  // ── Consumer information ──────────────────────────────────────────────
  bestelltam?: string | null;
  namedesverbrauchers?: string | null;
  anschriftdesverbrauchers?: string | null;

  // ── Agent registration ────────────────────────────────────────────────
  eintragung?: string | null;
  berufshaftpflichtversicherung?: string | null;
}

