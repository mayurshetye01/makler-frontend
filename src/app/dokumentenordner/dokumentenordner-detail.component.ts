import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { ApiService, DocumentFolder, Property } from '../core/api.service';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-dokumentenordner-detail',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatSelectModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatDialogModule
  ],
  templateUrl: './dokumentenordner-detail.component.html',
  styleUrl: './dokumentenordner-detail.component.scss'
})
export class DokumentenordnerDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private fb = inject(FormBuilder);

  loading = true;
  uploading = false;
  folder: DocumentFolder | null = null;
  properties: Property[] = [];

  linkForm = this.fb.group({ propertyId: [null as number | null] });
  selectedFiles: File[] = [];

  private get folderId(): number {
    return Number(this.route.snapshot.paramMap.get('id'));
  }

  ngOnInit(): void {
    this.api.getProperties().subscribe(props => this.properties = props);
    this.load();
  }

  load(): void {
    this.loading = true;
    this.api.getDocumentFolder(this.folderId).subscribe({
      next: folder => { this.folder = folder; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  get shareUrl(): string {
    return this.folder ? `${window.location.origin}/share/${this.folder.token}` : '';
  }

  copyLink(): void {
    navigator.clipboard.writeText(this.shareUrl).then(() => {
      this.snack.open('Link kopiert.', 'OK', { duration: 3000, panelClass: 'snack-success' });
    });
  }

  linkProperty(): void {
    const propertyId = this.linkForm.value.propertyId;
    if (!propertyId) return;
    this.api.updateDocumentFolder(this.folderId, { propertyId }).subscribe({
      next: () => { this.snack.open('Objekt verknüpft.', 'OK', { duration: 3000, panelClass: 'snack-success' }); this.load(); },
      error: () => this.snack.open('Fehler beim Verknüpfen.', 'OK', { duration: 4000, panelClass: 'snack-error' })
    });
  }

  revoke(): void {
    this.api.revokeDocumentFolder(this.folderId).subscribe({
      next: () => { this.snack.open('Link gesperrt.', 'OK', { duration: 3000, panelClass: 'snack-success' }); this.load(); },
      error: () => this.snack.open('Fehler beim Sperren.', 'OK', { duration: 4000, panelClass: 'snack-error' })
    });
  }

  reactivate(): void {
    this.api.regenerateDocumentFolder(this.folderId).subscribe({
      next: () => { this.snack.open('Neuer Link erstellt.', 'OK', { duration: 3000, panelClass: 'snack-success' }); this.load(); },
      error: () => this.snack.open('Fehler beim Erstellen des neuen Links.', 'OK', { duration: 4000, panelClass: 'snack-error' })
    });
  }

  deleteFolder(): void {
    if (!this.folder) return;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Ordner löschen',
        message: `Soll "${this.folder.displayName || 'dieser Ordner'}" inklusive aller enthaltenen Dokumente wirklich gelöscht werden?`,
        confirmText: 'Löschen',
        isDangerous: true
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.api.deleteDocumentFolder(this.folderId).subscribe({
          next: () => {
            this.snack.open('Ordner gelöscht.', 'OK', { duration: 3000, panelClass: 'snack-success' });
            this.router.navigate(['/dokumentenordner']);
          },
          error: () => this.snack.open('Fehler beim Löschen des Ordners.', 'OK', { duration: 4000, panelClass: 'snack-error' })
        });
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFiles = input.files ? Array.from(input.files) : [];
  }

  upload(): void {
    if (this.selectedFiles.length === 0) return;
    this.uploading = true;
    const count = this.selectedFiles.length;
    forkJoin(this.selectedFiles.map(file => this.api.uploadDocumentFile(this.folderId, file))).subscribe({
      next: () => {
        this.snack.open(`${count} Datei(en) hochgeladen.`, 'OK', { duration: 3000, panelClass: 'snack-success' });
        this.selectedFiles = [];
        this.uploading = false;
        this.load();
      },
      error: () => {
        this.snack.open('Fehler beim Hochladen einer oder mehrerer Dateien.', 'OK', { duration: 4000, panelClass: 'snack-error' });
        this.uploading = false;
        this.load();
      }
    });
  }

  downloadUrl(fileId: number): string {
    return this.folder ? this.api.publicFileUrl(this.folder.token, fileId) : '';
  }

  deleteFile(fileId: number, fileName: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Datei löschen',
        message: `Soll "${fileName}" wirklich gelöscht werden?`,
        confirmText: 'Löschen',
        isDangerous: true
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.api.deleteDocumentFile(this.folderId, fileId).subscribe({
          next: () => { this.snack.open('Datei gelöscht.', 'OK', { duration: 3000, panelClass: 'snack-success' }); this.load(); },
          error: () => this.snack.open('Fehler beim Löschen.', 'OK', { duration: 4000, panelClass: 'snack-error' })
        });
      }
    });
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  back(): void {
    this.router.navigate(['/dokumentenordner']);
  }
}
