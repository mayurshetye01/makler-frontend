export interface Kaufabsichtserklaerung {
  // ── Server-assigned ─────────────────────────────────────────────────────
  id?: number;
  status?: string;
  createdAt?: string;

  // ── Immobilie address ──────────────────────────────────────────────────
  immobilieStrasse?: string | null;
  immobilieHausnummer?: string | null;
  immobiliePlz?: string | null;
  immobilieOrt?: string | null;

  // ── Buyer contact ──────────────────────────────────────────────────────
  buyerName?: string | null;
  buyerEmail?: string | null;

  // ── Buyer address ──────────────────────────────────────────────────────
  buyerStrasse?: string | null;
  buyerHausnummer?: string | null;
  buyerPlz?: string | null;
  buyerOrt?: string | null;

  // ── Pricing & reservation ──────────────────────────────────────────────
  kaufpreis?: number | null;
  reservierungsgebuehr?: number | null;
  gebuehrInWorten?: string | null;
  zahlungsart?: string | null;
  reservierungVon?: string | null;
  reservierungBis?: string | null;

  // ── Signatures (base64 PNG, request only) ────────────────────────────
  maklerSignatureBase64?: string | null;
  kaeuferSignatureBase64?: string | null;
}

