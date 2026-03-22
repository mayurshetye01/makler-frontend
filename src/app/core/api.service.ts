import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Property } from '../models/property.model';
import { MaklerVertrag } from '../models/makler-vertrag.model';
import { Document } from '../models/document.model';

export { Property } from '../models/property.model';
export { MaklerVertrag } from '../models/makler-vertrag.model';
export { Document } from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  // ── Properties ─────────────────────────────────────────────────────────
  getProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.base}/api/properties`);
  }

  getProperty(id: number): Observable<Property> {
    return this.http.get<Property>(`${this.base}/api/properties/${id}`);
  }

  createProperty(dto: Property): Observable<Property> {
    return this.http.post<Property>(`${this.base}/api/properties`, dto);
  }

  updateProperty(id: number, dto: Property): Observable<Property> {
    return this.http.put<Property>(`${this.base}/api/properties/${id}`, dto);
  }

  // ── Verträge ───────────────────────────────────────────────────────────
  getVertraege(): Observable<MaklerVertrag[]> {
    return this.http.get<MaklerVertrag[]>(`${this.base}/api/vertraege`);
  }

  sendVertrag(dto: MaklerVertrag): Observable<MaklerVertrag> {
    return this.http.post<MaklerVertrag>(`${this.base}/api/vertraege/send`, dto);
  }

  // ── Dokumente ──────────────────────────────────────────────────────────
  getDocuments(): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.base}/api/documents`);
  }

  sendDocument(dto: Document): Observable<Document> {
    return this.http.post<Document>(`${this.base}/api/documents/send`, dto);
  }
}
