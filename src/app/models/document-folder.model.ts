export interface DocumentFile {
  id: number;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface DocumentFolder {
  id: number;
  propertyId: number | null;
  displayName: string;
  label: string | null;
  token: string;
  active: boolean;
  createdAt: string;
  files: DocumentFile[];
}

export interface PublicShare {
  displayName: string;
  files: DocumentFile[];
}
