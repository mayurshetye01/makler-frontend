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
  templateUrl: '../step-navigator/step-navigator-sheet.component.html',
  styleUrls: ['../step-navigator/step-navigator-sheet.component.scss']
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
  templateUrl: './step-form-shell.component.html',
  styleUrls: ['./step-form-shell.component.scss']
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
  templateUrl: '../review-block/review-block.component.html',
  styleUrls: ['../review-block/review-block.component.scss']
})
export class ReviewBlockComponent {
  @Input() section!: ReviewSection;
  @Input() form!: FormGroup;
  @Output() editStep = new EventEmitter<number>();

  getValue(key: string): string {
    const val = this.form.get(this.section.group)?.get(key)?.value;
    if (val === null || val === undefined || val === '') return '';
    const field = this.section.fields.find(f => f.key === key);
    if (field?.options) {
      const match = field.options.find(o => o.value === val || o.value === String(val));
      if (match) return match.label;
    }
    return String(val);
  }
}
