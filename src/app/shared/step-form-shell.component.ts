import {
  Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatBottomSheet, MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { AbstractControl, FormGroup } from '@angular/forms';
import { Pipe, PipeTransform } from '@angular/core';
import { StepDef, ReviewSection } from './step-form.types';

// ── Pipe: cast AbstractControl → FormGroup in templates ──────────────────────
@Pipe({ name: 'asFormGroup', standalone: true, pure: true })
export class AsFormGroupPipe implements PipeTransform {
  transform(ctrl: AbstractControl | null): FormGroup { return ctrl as FormGroup; }
}

// ── Bottom-sheet navigator ────────────────────────────────────────────────────
@Component({
  selector: 'app-step-navigator-sheet',
  standalone: true,
  imports: [CommonModule, MatListModule, MatIconModule],
  template: `
    <div class="nav-sheet">
      <div class="nav-sheet-title">Zu Schritt springen</div>
      <mat-list>
        <mat-list-item
          *ngFor="let step of steps; let i = index"
          class="nav-item"
          [class.nav-item--current]="i === currentStep"
          [class.nav-item--done]="completedSteps.has(step.key)"
          (click)="select(i)">
          <mat-icon matListItemIcon [class.done-icon]="completedSteps.has(step.key)">
            {{ completedSteps.has(step.key) ? 'check_circle' : step.icon }}
          </mat-icon>
          <span matListItemTitle>{{ step.label }}</span>
          <span matListItemMeta *ngIf="i === currentStep" class="current-badge">●</span>
        </mat-list-item>
      </mat-list>
    </div>
  `,
  styles: [`
    .nav-sheet { padding: 8px 0 24px; }
    .nav-sheet-title {
      font-size: 12px; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.08em; color: #64748B; padding: 8px 16px 12px;
    }
    mat-list-item { cursor: pointer; border-radius: 6px; margin: 0 8px; }
    mat-list-item:active { background: #F1F5F9; }
    .nav-item--current mat-icon, .nav-item--current span { color: #3B82F6 !important; font-weight: 700; }
    .nav-item--done mat-icon { color: #22C55E !important; }
    .done-icon { color: #22C55E !important; }
    .current-badge { color: #3B82F6; font-size: 10px; }
  `]
})
export class StepNavigatorSheetComponent {
  steps: StepDef[] = [];
  currentStep = 0;
  completedSteps = new Set<string>();
  private sheetRef = inject(MatBottomSheetRef);
  select(i: number): void { this.sheetRef.dismiss(i); }
}

// ── Shell component ───────────────────────────────────────────────────────────
@Component({
  selector: 'app-step-form-shell',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule, MatButtonModule,
    MatBottomSheetModule, MatListModule,
    MatProgressSpinnerModule,
  ],
  template: `
<div class="shell-card">

  <!-- Card header: step label + dots + counter -->
  <div class="shell-card-header">
    <div class="step-title-row">
      <span class="step-label step-label--clickable"
            (click)="openNavigator()" role="button" tabindex="0" (keyup.enter)="openNavigator()">
        {{ currentStepDef.label }}
        <mat-icon class="step-label-arrow">expand_more</mat-icon>
      </span>
      <div class="progress-dots">
        <span
          *ngFor="let s of steps; let i = index"
          class="dot"
          [class.dot--done]="completedSteps.has(s.key)"
          [class.dot--current]="i === currentStepIndex"
          (click)="stepClicked(i)">
        </span>
      </div>
      <span class="step-count">{{ currentStepIndex + 1 }} / {{ steps.length }}</span>
    </div>
  </div>

  <!-- Card body: projected step content -->
  <div class="shell-card-body">
    <ng-content></ng-content>
  </div>

  <!-- Card footer: back / next -->
  <div class="shell-card-footer">
    <button mat-stroked-button *ngIf="currentStepIndex > 0" class="back-btn" (click)="backClicked()">
      <span class="btn-inner"><mat-icon>arrow_back</mat-icon> Zurück</span>
    </button>
    <span class="nav-spacer"></span>
    <button mat-flat-button color="primary" class="next-btn" [class.final-btn]="isLastStep" [disabled]="busy" (click)="nextClicked()">
      <span class="btn-inner" *ngIf="!busy">
        {{ isLastStep ? finalLabel : 'Weiter' }}
        <mat-icon>{{ isLastStep ? finalIcon : 'arrow_forward' }}</mat-icon>
      </span>
      <mat-spinner *ngIf="busy" diameter="18"></mat-spinner>
    </button>
  </div>

</div>
  `,
  styles: [`
    .shell-card {
      border-radius: 10px;
      border: 1px solid #E2E8F0;
      background: #fff;
      box-shadow: 0 1px 4px rgba(0,0,0,0.07);
      overflow: hidden;
      margin-bottom: 16px;
    }

    /* Header */
    .shell-card-header {
      padding: 12px 16px 10px;
      border-bottom: 1px solid #E2E8F0;
    }
    .step-title-row { display: flex; align-items: center; gap: 8px; }
    .step-label { font-size: 15px; font-weight: 700; color: var(--brand-text, #0F172A); flex: 1; }
    .step-label--clickable {
      display: inline-flex; align-items: center; gap: 2px;
      cursor: pointer; user-select: none; border-radius: 4px;
      padding: 2px 4px; margin-left: -4px; transition: background 0.15s;
    }
    .step-label--clickable:hover, .step-label--clickable:focus { background: #F1F5F9; outline: none; }
    .step-label-arrow { font-size: 18px; width: 18px; height: 18px; color: #64748B; vertical-align: middle; }
    .step-count { font-size: 11px; color: var(--brand-muted, #64748B); white-space: nowrap; }

    /* Progress dots */
    .progress-dots { display: flex; gap: 5px; }
    .dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: #CBD5E1; cursor: pointer; transition: all 0.2s;
    }
    .dot--done    { background: #22C55E; }
    .dot--current { background: #3B82F6; width: 18px; border-radius: 4px; }

    /* Body */
    .shell-card-body { padding: 14px 16px 8px; }

    /* Footer nav */
    .shell-card-footer {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 16px 12px;
      border-top: 1px solid #E2E8F0;
    }
    .nav-spacer { flex: 1; }
    .back-btn {
      border-color: #CBD5E1 !important; color: #475569 !important;
      border-radius: 8px !important; min-width: 80px;
      font-size: 13px !important; height: 36px !important;
    }
    .next-btn {
      background-color: #3B82F6 !important; color: #fff !important;
      border-radius: 8px !important; min-width: 100px;
      font-weight: 600 !important; font-size: 13px !important; height: 36px !important;
    }
    .next-btn.final-btn {
      background-color: #16A34A !important;
    }
    .next-btn.final-btn:hover {
      background-color: #15803D !important;
      box-shadow: 0 2px 10px rgba(22,163,74,0.35) !important;
    }
    .next-btn:disabled { background-color: #93C5FD !important; }
    .btn-inner {
      display: inline-flex; align-items: center; gap: 4px; line-height: 1;
    }
    .btn-inner mat-icon {
      font-size: 16px !important; width: 16px !important;
      height: 16px !important; line-height: 16px !important;
    }

    @media (max-width: 600px) {
      .shell-card-header { padding: 10px 12px 8px; }
      .shell-card-body   { padding: 12px 12px 6px; }
      .shell-card-footer { padding: 8px 12px 10px; }
      .step-label { font-size: 14px; }
    }
  `]
})
export class StepFormShellComponent implements OnChanges {
  private sheet = inject(MatBottomSheet);

  @Input() steps: StepDef[] = [];
  @Input() currentStepIndex = 0;
  @Input() completedSteps = new Set<string>();
  @Input() busy = false;
  @Input() finalLabel = 'Speichern';
  @Input() finalIcon = 'check';

  @Output() stepChange = new EventEmitter<number>();
  @Output() back       = new EventEmitter<void>();
  @Output() next       = new EventEmitter<void>();

  currentStepDef: StepDef = { key: '', label: '', icon: '' };
  isLastStep = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['steps'] || changes['currentStepIndex']) {
      this.currentStepDef = this.steps[this.currentStepIndex] ?? { key: '', label: '', icon: '' };
      this.isLastStep = this.currentStepIndex === this.steps.length - 1;
    }
  }

  openNavigator(): void {
    const ref = this.sheet.open(StepNavigatorSheetComponent);
    const inst = ref.instance as StepNavigatorSheetComponent;
    inst.steps          = this.steps;
    inst.currentStep    = this.currentStepIndex;
    inst.completedSteps = this.completedSteps;
    ref.afterDismissed().subscribe((i: number | undefined) => {
      if (i !== undefined && i !== null) this.stepChange.emit(i);
    });
  }

  stepClicked(i: number): void { this.stepChange.emit(i); }
  backClicked(): void          { this.back.emit(); }
  nextClicked(): void          { this.next.emit(); }
}

// ── Review block (used in the final step of any form) ────────────────────────
@Component({
  selector: 'app-review-block',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="review-section">
      <div class="review-section-header">
        <span class="review-section-title">{{ section.label }}</span>
        <button mat-icon-button class="review-edit-btn" (click)="editStep.emit(section.stepIndex)">
          <mat-icon>edit</mat-icon>
        </button>
      </div>
      <div class="review-field" *ngFor="let field of section.fields">
        <span class="review-field-label">{{ field.label }}</span>
        <span class="review-field-value">{{ getValue(field.key) || '—' }}</span>
      </div>
    </div>
  `,
  styles: [`
    .review-section { border: 1px solid #E2E8F0; border-radius: 8px; margin-bottom: 12px; overflow: hidden; }
    .review-section-header {
      display: flex; align-items: center; justify-content: space-between;
      background: #F8FAFC; padding: 8px 12px; border-bottom: 1px solid #E2E8F0;
    }
    .review-section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: #64748B; }
    .review-edit-btn { width: 30px; height: 30px; line-height: 30px; }
    .review-edit-btn mat-icon { font-size: 16px; color: #3B82F6; }
    .review-field { display: flex; justify-content: space-between; padding: 6px 12px; border-bottom: 1px solid #F1F5F9; gap: 8px; }
    .review-field:last-child { border-bottom: none; }
    .review-field-label { font-size: 12px; color: #64748B; flex-shrink: 0; max-width: 45%; }
    .review-field-value { font-size: 13px; color: #0F172A; text-align: right; word-break: break-word; }
  `]
})
export class ReviewBlockComponent {
  @Input() section!: ReviewSection;
  @Input() form!: FormGroup;
  @Output() editStep = new EventEmitter<number>();

  getValue(key: string): string {
    const val = this.form.get(this.section.group)?.get(key)?.value;
    return (val === null || val === undefined || val === '') ? '' : String(val);
  }
}

