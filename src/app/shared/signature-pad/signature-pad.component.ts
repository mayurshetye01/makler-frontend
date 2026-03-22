import {
  Component, ElementRef, ViewChild, AfterViewInit,
  Output, EventEmitter, Input, OnDestroy, HostListener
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

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.resizeCanvas(canvas);
    this.signaturePad = new SignaturePad(canvas, {
      penColor: '#000000',
      backgroundColor: 'rgba(0,0,0,0)',
    });
    this.signaturePad.addEventListener('endStroke', () => {
      this.isSigned = !this.signaturePad.isEmpty();
      this.signatureChange.emit(this.isSigned ? this.signaturePad.toDataURL('image/png') : null);
    });
  }

  ngOnDestroy(): void {
    this.signaturePad?.off();
  }

  clear(): void {
    this.signaturePad.clear();
    this.isSigned = false;
    this.signatureChange.emit(null);
  }

  /** Called by parent to programmatically reset the pad after form submit. */
  reset(): void {
    this.clear();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.canvasRef) {
      const canvas = this.canvasRef.nativeElement;
      const data = this.signaturePad.toData();
      this.resizeCanvas(canvas);
      this.signaturePad.fromData(data);
    }
  }

  private resizeCanvas(canvas: HTMLCanvasElement): void {
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = canvas.offsetHeight * ratio;
    canvas.getContext('2d')!.scale(ratio, ratio);
  }
}
