export interface Ubergabeprotokoll {
  // ── Server-assigned ─────────────────────────────────────────────────────
  id?: number;
  propertyAddress?: string;
  status?: string;
  createdAt?: string;

  // ── Required on request ───────────────────────────────────────────────
  propertyId?: number | null;
  recipientEmail?: string | null;

  // ── Basic Information ──────────────────────────────────────────────────
  immobilienAdresse?: string | null;
  datumOrtstermin?: string | null;

  // ── Participants ──────────────────────────────────────────────────────
  uebergeberName?: string | null;
  verkaeuferName?: string | null;
  kaeuferName?: string | null;
  vertreterName?: string | null;
  zeugen?: string | null;

  // ── Condition & Issues ────────────────────────────────────────────────
  beanstandungText?: string | null;

  // ── Keys ───────────────────────────────────────────────────────────────
  schlusselVerbleibtBei?: string | null;
  schlusselKeineWeiteren?: boolean | null;
  schlusselKaufpreisBezahlt?: boolean | null;
  schlusselKaufpreisNichtBezahlt?: boolean | null;
  schlusselVerbliebVereinbart?: boolean | null;

  // ── Condition Checkboxes ───────────────────────────────────────────────
  zustandVertraglichOk?: boolean | null;
  zustandBeanstandung?: boolean | null;

  // ── Ownership ──────────────────────────────────────────────────────────
  imNamensDesEigentuemers?: boolean | null;
  anDenKaeufer?: boolean | null;
  inVertretung?: boolean | null;

  // ── Financial ─────────────────────────────────────────────────────────
  vorausverguteteKostenBetrag?: number | null;
  ibanVerkaeufer?: string | null;

  // ── Utility Meters ────────────────────────────────────────────────────
  gasZahlernummer?: string | null;
  gasZahlerstand?: string | null;
  wasserZahlernummer?: string | null;
  wasserZahlerstand?: string | null;
  stromZahlernummer?: string | null;
  stromZahlerstand?: string | null;
  vierterZahlerZahlernummer?: string | null;
  vierterZahlerZahlerstand?: string | null;

  // ── Signature ──────────────────────────────────────────────────────────
  datumUnterschrift?: string | null;

  // ── Signatures (base64 PNG, request only) ────────────────────────────
  uebergeberSignatureBase64?: string | null;
  uebernehmERSignatureBase64?: string | null;
}

