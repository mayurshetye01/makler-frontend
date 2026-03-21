import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// ── Models ────────────────────────────────────────────────────────────────────

export interface PropertyResponse {
  id: number;
  adresseobjekt: string;
  objektart: string | null;
  name1: string | null;
  termin: string | null;
  immobilienberater: string | null;
  herkunft: string | null;
  telefon1: string | null;
  email: string | null;
  verwaltung: string | null;
  wurdedieimmobilie: string | null;
  liegtbereits: string | null;
  eigentumers: number | null;
  stellplatz: number | null;
  einbaukuche: number | null;
  preisvorstellung: number | null;
  baujahr: number | null;
  wohnflache: number | null;
  anzahizimmer: number | null;
  nutzflache: number | null;
  denkmalschutz: string | null;
  nutzungsart: string | null;
  grundstuckgrosse: number | null;
  bezugmoglichab: string | null;
  bauweise: string | null;
  aussenfassade: string | null;
  warmedammung: string | null;
  baustil: string | null;
  keller: string | null;
  zustand: string | null;
  elektrikausbaujahr: number | null;
  balkonanzahl: number | null;
  fischalter: string | null;
  etage: number | null;
  etagenzahigesamt: number | null;
  anzahiwohneinheiten: number | null;
  wohneinheiten: string | null;
  personenuafzug: string | null;
  garage: string | null;
  gemeinschaftliche: string | null;
  erbbaurecht: string | null;
  heizung: string | null;
  befeuereng: string | null;
  warmwasserversorgung: string | null;
  badmitfenster: string | null;
  anzahlbadezimmer: number | null;
  wc: string | null;
  aussenstellplatz: string | null;
  boden: string | null;
  fenster: string | null;
  innenturen: string | null;
  kuchemitfenster: string | null;
  betreuteswohnen: string | null;
  seniorengerechtes: string | null;
  rollstuhlgerecht: string | null;
  kabelanschluss: string | null;
  teilung: string | null;
  lage: string | null;
  infrastruktur: string | null;
  verkehr: string | null;
  autobahnauffahrt: number | null;
  haltestelle: number | null;
  absprachemitihnen: string | null;
  status: string;
  onOfficeId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyRequest {
  termin?: string | null;
  immobilienberater?: string | null;
  herkunft?: string | null;
  name1?: string | null;
  adresseobjekt: string;
  telefon1?: string | null;
  email?: string | null;
  verwaltung?: string | null;
  wurdedieimmobilie?: string | null;
  liegtbereits?: string | null;
  eigentumers?: number | null;
  stellplatz?: number | null;
  einbaukuche?: number | null;
  preisvorstellung?: number | null;
  objektart?: string | null;
  baujahr?: number | null;
  wohnflache?: number | null;
  anzahizimmer?: number | null;
  nutzflache?: number | null;
  denkmalschutz?: string | null;
  nutzungsart?: string | null;
  grundstuckgrosse?: number | null;
  bezugmoglichab?: string | null;
  bauweise?: string | null;
  aussenfassade?: string | null;
  warmedammung?: string | null;
  baustil?: string | null;
  keller?: string | null;
  zustand?: string | null;
  elektrikausbaujahr?: number | null;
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
  heizung?: string | null;
  befeuereng?: string | null;
  warmwasserversorgung?: string | null;
  badmitfenster?: string | null;
  anzahlbadezimmer?: number | null;
  wc?: string | null;
  aussenstellplatz?: string | null;
  boden?: string | null;
  fenster?: string | null;
  innenturen?: string | null;
  kuchemitfenster?: string | null;
  betreuteswohnen?: string | null;
  seniorengerechtes?: string | null;
  rollstuhlgerecht?: string | null;
  kabelanschluss?: string | null;
  teilung?: string | null;
  lage?: string | null;
  infrastruktur?: string | null;
  verkehr?: string | null;
  autobahnauffahrt?: number | null;
  haltestelle?: number | null;
  absprachemitihnen?: string | null;
}

export interface MaklerVertragResponse {
  id: number;
  propertyId: number;
  propertyAddress: string;
  vor: string;
  strasse: string | null;
  postleitzahl: string | null;
  ort: string | null;
  legitimationsdokument: string | null;
  geburtsdatum: string | null;
  staatsangehorigkeit: string | null;
  objektart: string | null;
  grandbuch: string | null;
  hausnummer: string | null;
  angestrebter: string | null;
  vertragslaufzeit: string | null;
  zusatzliche: string | null;
  anmerkungen: string | null;
  ortdatum: string | null;
  email: string;
  bestelltam: string | null;
  namedesverbrauchers: string | null;
  anschriftdesverbrauchers: string | null;
  eintragung: string | null;
  berufshaftpflichtversicherung: string | null;
  skribbleDocumentId: string | null;
  status: string;
  createdAt: string;
}

export interface MaklerVertragRequest {
  propertyId: number;
  vor: string;
  strasse?: string | null;
  postleitzahl?: string | null;
  ort?: string | null;
  legitimationsdokument?: string | null;
  geburtsdatum?: string | null;
  staatsangehorigkeit?: string | null;
  objektart?: string | null;
  grandbuch?: string | null;
  hausnummer?: string | null;
  angestrebter?: string | null;
  vertragslaufzeit?: string | null;
  zusatzliche?: string | null;
  anmerkungen?: string | null;
  ortdatum?: string | null;
  email: string;
  bestelltam?: string | null;
  namedesverbrauchers?: string | null;
  anschriftdesverbrauchers?: string | null;
  eintragung?: string | null;
  berufshaftpflichtversicherung?: string | null;
}

export interface DocumentResponse {
  id: number;
  propertyId: number;
  propertyAddress: string;
  buyerName: string;
  buyerEmail: string;
  buyerStrasse: string | null;
  buyerHausnummer: string | null;
  buyerPlz: string | null;
  buyerOrt: string | null;
  kaufpreis: number | null;
  reservierungsgebuehr: number | null;
  gebuehrInWorten: string | null;
  zahlungsart: string | null;
  reservierungVon: string | null;
  reservierungBis: string | null;
  status: string;
  createdAt: string;
}

export interface DocumentRequest {
  propertyId: number;
  buyerName: string;
  buyerEmail: string;
  buyerStrasse?: string | null;
  buyerHausnummer?: string | null;
  buyerPlz?: string | null;
  buyerOrt?: string | null;
  kaufpreis?: number | null;
  reservierungsgebuehr?: number | null;
  gebuehrInWorten?: string | null;
  zahlungsart?: string | null;
  reservierungVon?: string | null;
  reservierungBis?: string | null;
}

// ── Service ───────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  // Properties
  getProperties(): Observable<PropertyResponse[]> {
    return this.http.get<PropertyResponse[]>(`${this.base}/api/properties`);
  }

  getProperty(id: number): Observable<PropertyResponse> {
    return this.http.get<PropertyResponse>(`${this.base}/api/properties/${id}`);
  }

  createProperty(req: PropertyRequest): Observable<PropertyResponse> {
    return this.http.post<PropertyResponse>(`${this.base}/api/properties`, req);
  }

  updateProperty(id: number, req: PropertyRequest): Observable<PropertyResponse> {
    return this.http.put<PropertyResponse>(`${this.base}/api/properties/${id}`, req);
  }

  // Verträge
  getVertraege(): Observable<MaklerVertragResponse[]> {
    return this.http.get<MaklerVertragResponse[]>(`${this.base}/api/vertraege`);
  }

  sendVertrag(req: MaklerVertragRequest): Observable<MaklerVertragResponse> {
    return this.http.post<MaklerVertragResponse>(`${this.base}/api/vertraege/send`, req);
  }

  // Dokumente
  getDocuments(): Observable<DocumentResponse[]> {
    return this.http.get<DocumentResponse[]>(`${this.base}/api/documents`);
  }

  sendDocument(req: DocumentRequest): Observable<DocumentResponse> {
    return this.http.post<DocumentResponse>(`${this.base}/api/documents/send`, req);
  }
}

