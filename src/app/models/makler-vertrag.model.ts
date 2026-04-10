export interface MaklerVertrag {
  // ── Server-assigned ─────────────────────────────────────────────────────
  id?: number;
  propertyAddress?: string;
  status?: string;
  createdAt?: string;

  // ── Required on request ───────────────────────────────────────────────
  propertyId?: number | null;
  verkaeuferEmail: string;

  // ── Verkäufer (Auftraggeber) ──────────────────────────────────────────
  verkaeuferNameFirma?: string | null;
  verkaeuferGeburtsdatum?: string | null;
  verkaeuferStrasse?: string | null;
  verkaeuferHausnummer?: string | null;
  verkaeuferPlz?: string | null;
  verkaeuferOrt?: string | null;
  verkaeuferTelefon?: string | null;

  // ── Legitimation ──────────────────────────────────────────────────────
  legitdokPersonalausweis?: boolean;
  legitdokReisepass?: boolean;
  verkaeuferAusweisnummer?: string | null;

  // ── Objekt details in contract ────────────────────────────────────────
  objektArt?: string | null;
  objektAdresse?: string | null;
  objektGrundbuchFlurstuck?: string | null;
  objektVerkaufspreis?: string | null;

  // ── Vertrag ───────────────────────────────────────────────────────────
  vertragsartAlleinauftrag?: boolean;
  vertragBeginn?: string | null;
  vertragEnde?: string | null;
  provisionProzent?: string | null;

  // ── Widerruf ──────────────────────────────────────────────────────────
  widerrufBestaetigung?: boolean;
  widerrufSofortbeginn?: boolean;

  // ── Sonstiges ─────────────────────────────────────────────────────────
  sonstigeVereinbarungen?: string | null;
  ortDatum?: string | null;

  // ── Signatures (base64 PNG, request only) ────────────────────────────
  maklerSignatureBase64?: string | null;
  verkaeuferSignatureBase64?: string | null;
}
