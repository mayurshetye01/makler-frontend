import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import JSZip from 'jszip';
import { ApiService, PublicShare } from '../core/api.service';

@Component({
  selector: 'app-share',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './share.component.html',
  styleUrl: './share.component.scss'
})
export class ShareComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  loading = true;
  notFound = false;
  loadError = false;
  share: PublicShare | null = null;
  token = '';

  downloadingAll = false;
  downloadAllError = false;

  ngOnInit(): void {
    this.token = this.route.snapshot.paramMap.get('token') ?? '';
    this.api.getPublicShare(this.token).subscribe({
      next: share => { this.share = share; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        if (err.status === 404) {
          this.notFound = true;
        } else {
          this.loadError = true;
        }
        this.loading = false;
      }
    });
  }

  downloadUrl(fileId: number): string {
    return this.api.publicFileUrl(this.token, fileId);
  }

  downloadAll(): void {
    if (!this.share || this.downloadingAll) return;
    const files = this.share.files;
    if (files.length === 0) return;

    this.downloadingAll = true;
    this.downloadAllError = false;

    forkJoin(files.map(file => this.api.downloadPublicFile(this.token, file.id))).subscribe({
      next: blobs => {
        const zip = new JSZip();
        const usedNames = new Set<string>();
        blobs.forEach((blob, i) => {
          zip.file(this.uniqueZipName(files[i].fileName, usedNames), blob);
        });

        zip.generateAsync({ type: 'blob' }).then(zipBlob => {
          const url = window.URL.createObjectURL(zipBlob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${this.share!.displayName || 'Dokumente'}.zip`;
          link.click();
          setTimeout(() => window.URL.revokeObjectURL(url), 10000);
          this.downloadingAll = false;
        });
      },
      error: () => {
        this.downloadAllError = true;
        this.downloadingAll = false;
      }
    });
  }

  private uniqueZipName(fileName: string, usedNames: Set<string>): string {
    if (!usedNames.has(fileName)) {
      usedNames.add(fileName);
      return fileName;
    }
    const dotIndex = fileName.lastIndexOf('.');
    const base = dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName;
    const ext = dotIndex > 0 ? fileName.slice(dotIndex) : '';
    let i = 2;
    let candidate = `${base} (${i})${ext}`;
    while (usedNames.has(candidate)) {
      i++;
      candidate = `${base} (${i})${ext}`;
    }
    usedNames.add(candidate);
    return candidate;
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
