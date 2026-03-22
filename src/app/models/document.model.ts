export interface Document {
  // ── Server-assigned (null/absent on request) ─────────────────────────
  id?: number;
  propertyAddress?: string;
  status?: string;
  createdAt?: string;

  // ── Required on request ───────────────────────────────────────────────
  propertyId: number;
  buyerName: string;
  buyerEmail: string;

  // ── Buyer address ─────────────────────────────────────────────────────
  buyerStrasse?: string | null;
  buyerHausnummer?: string | null;
  buyerPlz?: string | null;
  buyerOrt?: string | null;

  // ── Pricing & reservation ─────────────────────────────────────────────
  kaufpreis?: number | null;
  reservierungsgebuehr?: number | null;
  gebuehrInWorten?: string | null;
  zahlungsart?: string | null;
  reservierungVon?: string | null;
  reservierungBis?: string | null;

  // ── Signatures (base64 PNG, inbound only) ────────────────────────────
  maklerSignatureBase64?: string | null;
  kaeuferSignatureBase64?: string | null;
}
