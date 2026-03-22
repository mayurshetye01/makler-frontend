import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-collapsible-section',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="collapsible-trigger" (click)="open = !open">
      <mat-icon>{{ open ? 'expand_less' : 'expand_more' }}</mat-icon>
      <span>{{ label }}</span>
    </div>
    <div *ngIf="open" class="collapsible-body">
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .collapsible-trigger {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 4px;
      cursor: pointer;
      color: #3B82F6;
      font-size: 13px;
      font-weight: 600;
      user-select: none;
      border-top: 1px solid #E2E8F0;
      margin-top: 4px;
    }
    .collapsible-trigger mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .collapsible-body {
      padding-top: 4px;
      border-left: 2px solid #DBEAFE;
      padding-left: 10px;
      margin-left: 4px;
    }
  `]
})
export class CollapsibleSectionComponent {
  @Input() label = '';
  open = false;
}

