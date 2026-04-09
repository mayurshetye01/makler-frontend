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
  private baseApiUrl = environment.baseApiUrl;

  // ── Properties ─────────────────────────────────────────────────────────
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

   // ── Verträge ───────────────────────────────────────────────────────────
  getVertraege(): Observable<MaklerVertrag[]> {
    return this.http.get<MaklerVertrag[]>(`${this.baseApiUrl}/vertraege`);
  }

  sendVertrag(dto: MaklerVertrag): Observable<MaklerVertrag> {
    return this.http.post<MaklerVertrag>(`${this.baseApiUrl}/vertraege/send`, dto);
  }

  // ── Dokumente ──────────────────────────────────────────────────────────
  getDocuments(): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.baseApiUrl}/documents`);
  }

  sendDocument(dto: Document): Observable<Document> {
    return this.http.post<Document>(`${this.baseApiUrl}/documents/send`, dto);
  }

  downloadDocumentPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.baseApiUrl}/documents/${id}/pdf`, { responseType: 'blob' });
  }

  downloadVertragPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.baseApiUrl}/vertraege/${id}/pdf`, { responseType: 'blob' });
  }
}
