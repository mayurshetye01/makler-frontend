import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Property } from '../models/property.model';
import { MaklerVertrag } from '../models/makler-vertrag.model';
import { Kaufabsichtserklaerung } from '../models/kaufabsichtserklaerung.model';
import { Ubergabeprotokoll } from '../models/ubergabeprotokoll.model';
import { DocumentFolder, DocumentFile, PublicShare } from '../models/document-folder.model';

export { Property } from '../models/property.model';
export { MaklerVertrag } from '../models/makler-vertrag.model';
export { Kaufabsichtserklaerung } from '../models/kaufabsichtserklaerung.model';
export { Ubergabeprotokoll } from '../models/ubergabeprotokoll.model';
export { DocumentFolder, DocumentFile, PublicShare } from '../models/document-folder.model';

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

  // ── Document folders (Makler-authenticated) ────────────────────────────
  createDocumentFolder(dto: { propertyId?: number; label?: string }): Observable<DocumentFolder> {
    return this.http.post<DocumentFolder>(`${this.baseApiUrl}/document-folders`, dto);
  }

  getDocumentFolders(propertyId?: number): Observable<DocumentFolder[]> {
    let params = new HttpParams();
    if (propertyId != null) params = params.set('propertyId', propertyId);
    return this.http.get<DocumentFolder[]>(`${this.baseApiUrl}/document-folders`, { params });
  }

  getDocumentFolder(id: number): Observable<DocumentFolder> {
    return this.http.get<DocumentFolder>(`${this.baseApiUrl}/document-folders/${id}`);
  }

  updateDocumentFolder(id: number, dto: { propertyId?: number; label?: string }): Observable<DocumentFolder> {
    return this.http.patch<DocumentFolder>(`${this.baseApiUrl}/document-folders/${id}`, dto);
  }

  uploadDocumentFile(folderId: number, file: File): Observable<DocumentFile> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<DocumentFile>(`${this.baseApiUrl}/document-folders/${folderId}/documents`, formData);
  }

  deleteDocumentFile(folderId: number, fileId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseApiUrl}/document-folders/${folderId}/documents/${fileId}`);
  }

  deleteDocumentFolder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseApiUrl}/document-folders/${id}`);
  }

  revokeDocumentFolder(id: number): Observable<DocumentFolder> {
    return this.http.post<DocumentFolder>(`${this.baseApiUrl}/document-folders/${id}/revoke`, {});
  }

  regenerateDocumentFolder(id: number): Observable<DocumentFolder> {
    return this.http.post<DocumentFolder>(`${this.baseApiUrl}/document-folders/${id}/regenerate`, {});
  }

  // ── Public share (no auth) ──────────────────────────────────────────────
  getPublicShare(token: string): Observable<PublicShare> {
    return this.http.get<PublicShare>(`${environment.baseUrl}/public/share/${token}`);
  }

  publicFileUrl(token: string, fileId: number): string {
    return `${environment.baseUrl}/public/share/${token}/documents/${fileId}`;
  }

  downloadPublicFile(token: string, fileId: number): Observable<Blob> {
    return this.http.get(this.publicFileUrl(token, fileId), { responseType: 'blob' });
  }
}
