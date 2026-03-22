import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-collapsible-section',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './collapsible-section.component.html',
  styleUrl: './collapsible-section.component.scss'
})
export class CollapsibleSectionComponent {
  @Input() label = '';
  open = false;
}
