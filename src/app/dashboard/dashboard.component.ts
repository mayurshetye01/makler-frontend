import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../core/api.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);

  propertyCount: number | null = null;
  vertragCount: number | null = null;
  dokumenteCount: number | null = null;

  showVertragCount = false;
  showDokumenteCount = false;

  toggleVertragCount(): void {
    this.showVertragCount = !this.showVertragCount;
  }

  toggleDokumenteCount(): void {
    this.showDokumenteCount = !this.showDokumenteCount;
  }

  ngOnInit(): void {
    forkJoin({
      properties:              this.api.getProperties(),
      maklervertraege:         this.api.getMaklervertraege(),
      kaufabsichtserklaerungen: this.api.getKaufabsichtserklaerungen(),
      ubergabeprotokolle:      this.api.getUbergabeprotokolle()
    }).subscribe({
      next: ({ properties, maklervertraege, kaufabsichtserklaerungen, ubergabeprotokolle }) => {
        this.propertyCount  = properties.length;
        this.vertragCount   = maklervertraege.length;
        this.dokumenteCount = kaufabsichtserklaerungen.length + ubergabeprotokolle.length;
      },
      error: () => {
        this.propertyCount  = 0;
        this.vertragCount   = 0;
        this.dokumenteCount = 0;
      }
    });
  }
}
