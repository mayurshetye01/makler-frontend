import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Property } from '../models/property.model';
import { MaklerVertrag } from '../models/makler-vertrag.model';
import { Kaufabsichtserklaerung } from '../models/kaufabsichtserklaerung.model';
import { Ubergabeprotokoll } from '../models/ubergabeprotokoll.model';

export { Property } from '../models/property.model';
export { MaklerVertrag } from '../models/makler-vertrag.model';
export { Kaufabsichtserklaerung } from '../models/kaufabsichtserklaerung.model';
export { Ubergabeprotokoll } from '../models/ubergabeprotokoll.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseApiUrl = environment.baseApiUrl;

  // ── Properties ──────────────────────────────────────────────────────────────
  getProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.baseApiUrl}/properties`);
  }

  getProperty(id: number): Observable<Property> {
    return this.http.get<Property>(`${this.baseApiUrl}/properties/${id}`);
  }

  createProperty(dto: Property): Observable<Property> {
    return this.http.post<Property>(`${this.baseApiUrl}/properties`, dto);
  }

  updateProperty(id: number, dto: Property): Observable<Property> {
    return this.http.put<Property>(`${this.baseApiUrl}/properties/${id}`, dto);
  }

  deleteProperty(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseApiUrl}/properties/${id}`);
  }

  syncProperty(id: number): Observable<Property> {
    return this.http.post<Property>(`${this.baseApiUrl}/properties/${id}/sync`, {});
  }

  // ── Maklerverträge ─────────────────────────────────────────────────────
  getMaklervertraege(): Observable<MaklerVertrag[]> {
    return this.http.get<MaklerVertrag[]>(`${this.baseApiUrl}/maklervertraege`);
  }

  sendMaklervertrag(dto: MaklerVertrag): Observable<MaklerVertrag> {
    return this.http.post<MaklerVertrag>(`${this.baseApiUrl}/maklervertraege/send`, dto);
  }

  downloadMaklervertragPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.baseApiUrl}/maklervertraege/${id}/pdf`, { responseType: 'blob' });
  }

  // ── Kaufabsichtserklärungen ────────────────────────────────────────────
  getKaufabsichtserklaerungen(): Observable<Kaufabsichtserklaerung[]> {
    return this.http.get<Kaufabsichtserklaerung[]>(`${this.baseApiUrl}/kaufabsichtserklaerungen`);
  }

  sendKaufabsichtserklaerung(dto: Kaufabsichtserklaerung): Observable<Kaufabsichtserklaerung> {
    return this.http.post<Kaufabsichtserklaerung>(`${this.baseApiUrl}/kaufabsichtserklaerungen/send`, dto);
  }

  downloadKaufabsichtserklaerungPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.baseApiUrl}/kaufabsichtserklaerungen/${id}/pdf`, { responseType: 'blob' });
  }

  // ── Übergabeprotokolle ─────────────────────────────────────────────────
  getUbergabeprotokolle(): Observable<Ubergabeprotokoll[]> {
    return this.http.get<Ubergabeprotokoll[]>(`${this.baseApiUrl}/ubergabeprotokolle`);
  }

  sendUbergabeprotokoll(dto: Ubergabeprotokoll): Observable<Ubergabeprotokoll> {
    return this.http.post<Ubergabeprotokoll>(`${this.baseApiUrl}/ubergabeprotokolle/send`, dto);
  }

  downloadUbergabeprotokollPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.baseApiUrl}/ubergabeprotokolle/${id}/pdf`, { responseType: 'blob' });
  }
}
