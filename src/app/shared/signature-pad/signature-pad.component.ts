import {
  Component, ElementRef, ViewChild, AfterViewInit,
  Output, EventEmitter, Input, OnDestroy, HostListener, ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import SignaturePad from 'signature_pad';

@Component({
  selector: 'app-signature-pad',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './signature-pad.component.html',
  styleUrl: './signature-pad.component.scss'
})
export class SignaturePadComponent implements AfterViewInit, OnDestroy {
  @Input() label = 'Unterschrift';
  @Input() required = false;

  /** Emits base64 PNG data URL, or null when cleared. */
  @Output() signatureChange = new EventEmitter<string | null>();

  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private signaturePad!: SignaturePad;
  isSigned = false;

  constructor(private cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;

    // Ensure canvas parent has computed dimensions before resizing
    // This is important for forms that are initially hidden or in tabs
    if (canvas.offsetWidth === 0 || canvas.offsetHeight === 0) {
      setTimeout(() => this.initializeSignaturePad(canvas), 50);
    } else {
      this.initializeSignaturePad(canvas);
    }
  }

   private initializeSignaturePad(canvas: HTMLCanvasElement): void {
     // Set initial dimensions before creating SignaturePad
     this.resizeCanvas(canvas);

     this.signaturePad = new SignaturePad(canvas, {
       penColor: '#000000',
       backgroundColor: 'rgba(0,0,0,0)',
       velocityFilterWeight: 0.7,
       minWidth: 0.5,
       maxWidth: 2.5,
       throttle: 16,
     });

     // Clear placeholder immediately when user starts drawing
     this.signaturePad.addEventListener('beginStroke', () => {
       if (!this.isSigned) {
         this.isSigned = true;
         this.cdr.markForCheck();
       }
     });

     // Listen for signature changes
     this.signaturePad.addEventListener('endStroke', () => {
       this.onSignatureChange();
     });

    // Force a final resize to ensure proper initialization
    setTimeout(() => {
      this.resizeCanvas(canvas);
      // Redraw if there was any data
      if (this.signaturePad && this.signaturePad.isEmpty && !this.signaturePad.isEmpty()) {
        const data = this.signaturePad.toData();
        this.signaturePad.clear();
        this.signaturePad.fromData(data);
      }
    }, 50);
  }

  ngOnDestroy(): void {
    if (this.signaturePad) {
      this.signaturePad.off();
    }
  }

  clear(): void {
    if (this.signaturePad) {
      this.signaturePad.clear();
      this.isSigned = false;
      this.signatureChange.emit(null);
      this.cdr.markForCheck();
    }
  }

  /** Called by parent to programmatically reset the pad after form submit. */
  reset(): void {
    this.clear();
  }

  private onSignatureChange(): void {
    this.isSigned = !this.signaturePad.isEmpty();
    this.signatureChange.emit(this.isSigned ? this.signaturePad.toDataURL('image/png') : null);
    this.cdr.markForCheck();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.canvasRef && this.signaturePad) {
      const canvas = this.canvasRef.nativeElement;
      const data = this.signaturePad.toData();
      this.resizeCanvas(canvas);
      this.signaturePad.fromData(data);
    }
  }

  /** Called when the parent tab/container becomes visible */
  onTabVisible(): void {
    if (this.canvasRef && this.signaturePad) {
      const canvas = this.canvasRef.nativeElement;
      // Check if canvas has valid dimensions after becoming visible
      if (canvas.offsetWidth === 0 || canvas.offsetHeight === 0) {
        // Re-initialize if dimensions are wrong
        setTimeout(() => {
          const data = this.signaturePad.toData();
          this.resizeCanvas(canvas);
          this.signaturePad.fromData(data);
        }, 50);
      } else {
        // Just resize if dimensions are valid
        const data = this.signaturePad.toData();
        this.resizeCanvas(canvas);
        this.signaturePad.fromData(data);
      }
    }
  }

  private resizeCanvas(canvas: HTMLCanvasElement): void {
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;

    // Only resize if canvas has valid dimensions
    if (width > 0 && height > 0) {
      canvas.width = width * ratio;
      canvas.height = height * ratio;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(ratio, ratio);
      }
    }
  }
}
