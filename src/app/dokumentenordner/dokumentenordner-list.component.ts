import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService, DocumentFolder, Property } from '../core/api.service';

@Component({
  selector: 'app-dokumentenordner-list',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatSelectModule,
    MatInputModule, MatSnackBarModule, MatProgressSpinnerModule
  ],
  templateUrl: './dokumentenordner-list.component.html',
  styleUrl: './dokumentenordner-list.component.scss'
})
export class DokumentenordnerListComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  loading = true;
  showCreateForm = false;
  folders: DocumentFolder[] = [];
  properties: Property[] = [];
  filterPropertyId: number | null = null;

  createForm = this.fb.group({
    propertyId: [null as number | null],
    label: ['']
  });

  ngOnInit(): void {
    const propertyIdParam = this.route.snapshot.queryParamMap.get('propertyId');
    this.filterPropertyId = propertyIdParam ? Number(propertyIdParam) : null;
    if (this.filterPropertyId) {
      this.createForm.patchValue({ propertyId: this.filterPropertyId });
      this.showCreateForm = true;
    }

    this.api.getProperties().subscribe(props => this.properties = props);
    this.loadFolders();
  }

  loadFolders(): void {
    this.loading = true;
    this.api.getDocumentFolders(this.filterPropertyId ?? undefined).subscribe({
      next: folders => { this.folders = folders; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  clearFilter(): void {
    this.router.navigate(['/dokumentenordner']);
    this.filterPropertyId = null;
    this.loadFolders();
  }

  createFolder(): void {
    const propertyId = this.createForm.value.propertyId ?? undefined;
    const label = this.createForm.value.label?.trim() || undefined;
    if (!propertyId && !label) {
      this.snack.open('Bitte ein Objekt auswählen oder eine Bezeichnung eingeben.', 'OK', { duration: 4000, panelClass: 'snack-error' });
      return;
    }
    this.api.createDocumentFolder({ propertyId, label }).subscribe({
      next: folder => {
        this.snack.open('Ordner erstellt.', 'OK', { duration: 3000, panelClass: 'snack-success' });
        this.createForm.reset();
        this.showCreateForm = false;
        this.router.navigate(['/dokumentenordner', folder.id]);
      },
      error: () => {
        this.snack.open('Fehler beim Erstellen des Ordners.', 'OK', { duration: 4000, panelClass: 'snack-error' });
      }
    });
  }

  copyLink(folder: DocumentFolder): void {
    const url = `${window.location.origin}/share/${folder.token}`;
    navigator.clipboard.writeText(url).then(() => {
      this.snack.open('Link kopiert.', 'OK', { duration: 3000, panelClass: 'snack-success' });
    });
  }

  revoke(folder: DocumentFolder): void {
    this.api.revokeDocumentFolder(folder.id).subscribe({
      next: () => { this.snack.open('Link gesperrt.', 'OK', { duration: 3000, panelClass: 'snack-success' }); this.loadFolders(); },
      error: () => this.snack.open('Fehler beim Sperren.', 'OK', { duration: 4000, panelClass: 'snack-error' })
    });
  }

  reactivate(folder: DocumentFolder): void {
    this.api.regenerateDocumentFolder(folder.id).subscribe({
      next: () => { this.snack.open('Neuer Link erstellt.', 'OK', { duration: 3000, panelClass: 'snack-success' }); this.loadFolders(); },
      error: () => this.snack.open('Fehler beim Erstellen des neuen Links.', 'OK', { duration: 4000, panelClass: 'snack-error' })
    });
  }
}
