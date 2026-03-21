import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatStepperModule, MatStepper } from '@angular/material/stepper';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-objekterfassung',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatStepperModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatCardModule,
    MatIconModule
  ],
  styles: [`
    .desktop-stepper { display: block; }
    .mobile-tabs-container { display: none; }
    
    @media (max-width: 768px) {
      .desktop-stepper { display: none; }
      .mobile-tabs-container { display: block; }
    }
    
    .mobile-tabs-header {
      background: #F8FAFC;
      border-bottom: 2px solid #e0e0e0;
      display: flex;
      gap: 0;
      overflow-x: auto;
      padding: 0;
      margin-bottom: 16px;
    }
    
    .tab-button {
      flex: 1;
      min-width: 80px;
      padding: 12px 8px;
      border: none;
      background: #F8FAFC;
      color: #666;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      border-bottom: 3px solid transparent;
      transition: all 0.3s ease;
    }
    
    .tab-button.active {
      color: #3B82F6;
      border-bottom-color: #3B82F6;
      background: #f0f7ff;
    }
    
    .tab-content { 
      padding: 16px 0;
      animation: fadeIn 0.3s ease;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `],
  template: `
    <div class="page-container">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:4px;">
        <button mat-icon-button (click)="router.navigate(['/objekte'])" title="Zurück zur Liste">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1 style="margin:0;">{{ editId ? 'Objekt bearbeiten #' + editId : 'Objekterfassung' }}</h1>
      </div>
      <p style="color:#666;margin-bottom:24px;padding-left:52px;">Erfassen Sie alle Objektdaten. Nur <em>Adresse Objekt</em> ist Pflichtfeld.</p>

      <mat-progress-bar *ngIf="loading" mode="indeterminate" style="margin-bottom:16px;"></mat-progress-bar>

      <!-- Mobile: Tabs Interface -->
      <div class="mobile-tabs-container">
        <div class="mobile-tabs-header">
          <button class="tab-button" 
                  [class.active]="currentMobileStep === 0" 
                  (click)="currentMobileStep = 0">Basis</button>
          <button class="tab-button" 
                  [class.active]="currentMobileStep === 1" 
                  (click)="currentMobileStep = 1">Eigentümer</button>
          <button class="tab-button" 
                  [class.active]="currentMobileStep === 2" 
                  (click)="currentMobileStep = 2">Preise</button>
          <button class="tab-button" 
                  [class.active]="currentMobileStep === 3" 
                  (click)="currentMobileStep = 3">Gebäude</button>
          <button class="tab-button" 
                  [class.active]="currentMobileStep === 4" 
                  (click)="currentMobileStep = 4">Ausstatt.</button>
          <button class="tab-button" 
                  [class.active]="currentMobileStep === 5" 
                  (click)="currentMobileStep = 5">Lage</button>
        </div>
        
        <!-- Step 0: Basis -->
        <div class="tab-content" *ngIf="currentMobileStep === 0">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Termin & Berater</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Termin</mat-label>
                  <input matInput [formControl]="f('termin')" placeholder="z.B. 20.03.2026 10:00">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Immobilienberater</mat-label>
                  <input matInput [formControl]="f('immobilienberater')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Herkunft / Tippgeber</mat-label>
                  <input matInput [formControl]="f('herkunft')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-flat-button color="primary" (click)="currentMobileStep = 1">Weiter</button>
          </div>
        </div>

        <!-- Step 1: Eigentümer -->
        <div class="tab-content" *ngIf="currentMobileStep === 1">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Kontaktdaten des Eigentümers</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Name</mat-label>
                  <input matInput [formControl]="f('name1')">
                </mat-form-field>
                <mat-form-field appearance="outline" style="flex:2 1 300px">
                  <mat-label>Adresse Objekt *</mat-label>
                  <input matInput [formControl]="f('adresseobjekt')" placeholder="Straße, PLZ, Ort">
                  <mat-error *ngIf="f('adresseobjekt').hasError('required')">Pflichtfeld</mat-error>
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Telefon Privat</mat-label>
                  <input matInput [formControl]="f('telefon1')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>E-Mail Adresse</mat-label>
                  <input matInput [formControl]="f('email')" type="email">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Verwaltung</mat-label>
                  <input matInput [formControl]="f('verwaltung')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button (click)="currentMobileStep = 0">Zurück</button>
            <button mat-flat-button color="primary" (click)="currentMobileStep = 2">Weiter</button>
          </div>
        </div>

        <!-- Step 2: Preise & Typ -->
        <div class="tab-content" *ngIf="currentMobileStep === 2">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Preisvorstellungen</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Preisvorstellung des Eigentümers</mat-label>
                  <span matPrefix>€&nbsp;</span>
                  <input matInput [formControl]="f('eigentumers')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Preis inkl. Stellplatz</mat-label>
                  <span matPrefix>€&nbsp;</span>
                  <input matInput [formControl]="f('stellplatz')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Preis inkl. Einbauküche</mat-label>
                  <span matPrefix>€&nbsp;</span>
                  <input matInput [formControl]="f('einbaukuche')" type="number" min="0">
                </mat-form-field>
              </div>

              <p class="form-section-title">Objekttyp & Größen</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Objektart</mat-label>
                  <input matInput [formControl]="f('objektart')" placeholder="z.B. Wohnung, Haus">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Baujahr</mat-label>
                  <input matInput [formControl]="f('baujahr')" type="number" min="1800" max="2026">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Wohnfläche</mat-label>
                  <input matInput [formControl]="f('wohnflache')" type="number" min="0">
                  <span matSuffix>&nbsp;m²</span>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Anzahl Zimmer</mat-label>
                  <input matInput [formControl]="f('anzahizimmer')" type="number" min="0">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Nutzfläche</mat-label>
                  <input matInput [formControl]="f('nutzflache')" type="number" min="0">
                  <span matSuffix>&nbsp;m²</span>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Grundstücksgröße</mat-label>
                  <input matInput [formControl]="f('grundstuckgrosse')" type="number" min="0">
                  <span matSuffix>&nbsp;m²</span>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Nutzungsart</mat-label>
                  <input matInput [formControl]="f('nutzungsart')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Bezug möglich ab</mat-label>
                  <input matInput [formControl]="f('bezugmoglichab')" type="date">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Bereits auf dem Markt angeboten?</mat-label>
                  <input matInput [formControl]="f('wurdedieimmobilie')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Energieausweis vorhanden?</mat-label>
                  <input matInput [formControl]="f('liegtbereits')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button (click)="currentMobileStep = 1">Zurück</button>
            <button mat-flat-button color="primary" (click)="currentMobileStep = 3">Weiter</button>
          </div>
        </div>

        <!-- Step 3: Gebäude -->
        <div class="tab-content" *ngIf="currentMobileStep === 3">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Bauweise & Zustand</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Bauweise</mat-label>
                  <input matInput [formControl]="f('bauweise')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Außenfassade</mat-label>
                  <input matInput [formControl]="f('aussenfassade')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Wärmedämmung</mat-label>
                  <input matInput [formControl]="f('warmedammung')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Baustil</mat-label>
                  <input matInput [formControl]="f('baustil')">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Keller</mat-label>
                  <input matInput [formControl]="f('keller')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Zustand</mat-label>
                  <input matInput [formControl]="f('zustand')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Elektrik aus Baujahr</mat-label>
                  <input matInput [formControl]="f('elektrikausbaujahr')" type="number">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Denkmalschutz</mat-label>
                  <input matInput [formControl]="f('denkmalschutz')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Erbbaurecht</mat-label>
                  <input matInput [formControl]="f('erbbaurecht')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button (click)="currentMobileStep = 2">Zurück</button>
            <button mat-flat-button color="primary" (click)="currentMobileStep = 4">Weiter</button>
          </div>
        </div>

        <!-- Step 4: Ausstattung -->
        <div class="tab-content" *ngIf="currentMobileStep === 4">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Einheit</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Balkon Anzahl</mat-label>
                  <input matInput [formControl]="f('balkonanzahl')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>FI-Schalter</mat-label>
                  <input matInput [formControl]="f('fischalter')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Etage</mat-label>
                  <input matInput [formControl]="f('etage')" type="number">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Etagenzahl gesamt</mat-label>
                  <input matInput [formControl]="f('etagenzahigesamt')" type="number" min="0">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Wohneinheiten gesamt</mat-label>
                  <input matInput [formControl]="f('anzahiwohneinheiten')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Wohneinheiten mtl.</mat-label>
                  <input matInput [formControl]="f('wohneinheiten')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Personenaufzug</mat-label>
                  <input matInput [formControl]="f('personenuafzug')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Garage</mat-label>
                  <input matInput [formControl]="f('garage')">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Gemeinschaftliche Nutzung</mat-label>
                  <input matInput [formControl]="f('gemeinschaftliche')">
                </mat-form-field>
              </div>

              <p class="form-section-title">Heizung & Energie</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Heizung</mat-label>
                  <input matInput [formControl]="f('heizung')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Befeuerung</mat-label>
                  <input matInput [formControl]="f('befeuereng')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Warmwasserversorgung</mat-label>
                  <input matInput [formControl]="f('warmwasserversorgung')">
                </mat-form-field>
              </div>

              <p class="form-section-title">Innenausstattung</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Bad mit Fenster</mat-label>
                  <input matInput [formControl]="f('badmitfenster')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Anzahl Badezimmer</mat-label>
                  <input matInput [formControl]="f('anzahlbadezimmer')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Anzahl sep. WC</mat-label>
                  <input matInput [formControl]="f('wc')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Außenstellplatz</mat-label>
                  <input matInput [formControl]="f('aussenstellplatz')">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Boden</mat-label>
                  <input matInput [formControl]="f('boden')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Innentüren</mat-label>
                  <input matInput [formControl]="f('innenturen')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Küche mit Fenster</mat-label>
                  <input matInput [formControl]="f('kuchemitfenster')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Kabelanschluss</mat-label>
                  <input matInput [formControl]="f('kabelanschluss')">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline" style="flex:2 1 320px">
                  <mat-label>Fenster (Beschreibung)</mat-label>
                  <textarea matInput [formControl]="f('fenster')" rows="3"></textarea>
                </mat-form-field>
              </div>

              <p class="form-section-title">Barrierefreiheit & Sonstiges</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Betreutes Wohnen</mat-label>
                  <input matInput [formControl]="f('betreuteswohnen')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Seniorengerechtes Wohnen</mat-label>
                  <input matInput [formControl]="f('seniorengerechtes')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Rollstuhlgerecht</mat-label>
                  <input matInput [formControl]="f('rollstuhlgerecht')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Teilung</mat-label>
                  <input matInput [formControl]="f('teilung')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button (click)="currentMobileStep = 3">Zurück</button>
            <button mat-flat-button color="primary" (click)="currentMobileStep = 5">Weiter</button>
          </div>
        </div>

        <!-- Step 5: Lage & Notizen -->
        <div class="tab-content" *ngIf="currentMobileStep === 5">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Lage</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Lage</mat-label>
                  <input matInput [formControl]="f('lage')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Verkehr</mat-label>
                  <input matInput [formControl]="f('verkehr')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Fahrminuten bis Autobahn</mat-label>
                  <input matInput [formControl]="f('autobahnauffahrt')" type="number" min="0">
                  <span matSuffix>&nbsp;min</span>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Fußminuten bis ÖPNV</mat-label>
                  <input matInput [formControl]="f('haltestelle')" type="number" min="0">
                  <span matSuffix>&nbsp;min</span>
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline" style="flex:1 1 100%">
                  <mat-label>Infrastruktur</mat-label>
                  <textarea matInput [formControl]="f('infrastruktur')" rows="3"></textarea>
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline" style="flex:1 1 100%">
                  <mat-label>Absprache Fotos / Mieter</mat-label>
                  <textarea matInput [formControl]="f('absprachemitihnen')" rows="3"></textarea>
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button (click)="currentMobileStep = 4">Zurück</button>
            <button mat-flat-button color="primary" [disabled]="loading" (click)="submit()">
              {{ editId ? 'Änderungen speichern' : 'Speichern &amp; Senden' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Desktop: Stepper -->
      <mat-stepper #stepper linear="false" orientation="horizontal" class="desktop-stepper">

        <!-- ── Step 1: Basis ─────────────────────────────────────────── -->
        <mat-step label="Basis">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Termin & Berater</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Termin</mat-label>
                  <input matInput [formControl]="f('termin')" placeholder="z.B. 20.03.2026 10:00">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Immobilienberater</mat-label>
                  <input matInput [formControl]="f('immobilienberater')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Herkunft / Tippgeber</mat-label>
                  <input matInput [formControl]="f('herkunft')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-flat-button color="primary" matStepperNext>Weiter</button>
          </div>
        </mat-step>

        <!-- ── Step 2: Eigentümer ────────────────────────────────────── -->
        <mat-step label="Eigentümer">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Kontaktdaten des Eigentümers</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Name</mat-label>
                  <input matInput [formControl]="f('name1')">
                </mat-form-field>
                <mat-form-field appearance="outline" style="flex:2 1 300px">
                  <mat-label>Adresse Objekt *</mat-label>
                  <input matInput [formControl]="f('adresseobjekt')" placeholder="Straße, PLZ, Ort">
                  <mat-error *ngIf="f('adresseobjekt').hasError('required')">Pflichtfeld</mat-error>
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Telefon Privat</mat-label>
                  <input matInput [formControl]="f('telefon1')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>E-Mail Adresse</mat-label>
                  <input matInput [formControl]="f('email')" type="email">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Verwaltung</mat-label>
                  <input matInput [formControl]="f('verwaltung')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button matStepperPrevious>Zurück</button>
            <button mat-flat-button color="primary" matStepperNext>Weiter</button>
          </div>
        </mat-step>

        <!-- ── Step 3: Preise & Typ ──────────────────────────────────── -->
        <mat-step label="Preise & Typ">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Preisvorstellungen</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Preisvorstellung des Eigentümers</mat-label>
                  <span matPrefix>€&nbsp;</span>
                  <input matInput [formControl]="f('eigentumers')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Preis inkl. Stellplatz</mat-label>
                  <span matPrefix>€&nbsp;</span>
                  <input matInput [formControl]="f('stellplatz')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Preis inkl. Einbauküche</mat-label>
                  <span matPrefix>€&nbsp;</span>
                  <input matInput [formControl]="f('einbaukuche')" type="number" min="0">
                </mat-form-field>
              </div>

              <p class="form-section-title">Objekttyp & Größen</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Objektart</mat-label>
                  <input matInput [formControl]="f('objektart')" placeholder="z.B. Wohnung, Haus">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Baujahr</mat-label>
                  <input matInput [formControl]="f('baujahr')" type="number" min="1800" max="2026">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Wohnfläche</mat-label>
                  <input matInput [formControl]="f('wohnflache')" type="number" min="0">
                  <span matSuffix>&nbsp;m²</span>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Anzahl Zimmer</mat-label>
                  <input matInput [formControl]="f('anzahizimmer')" type="number" min="0">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Nutzfläche</mat-label>
                  <input matInput [formControl]="f('nutzflache')" type="number" min="0">
                  <span matSuffix>&nbsp;m²</span>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Grundstücksgröße</mat-label>
                  <input matInput [formControl]="f('grundstuckgrosse')" type="number" min="0">
                  <span matSuffix>&nbsp;m²</span>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Nutzungsart</mat-label>
                  <input matInput [formControl]="f('nutzungsart')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Bezug möglich ab</mat-label>
                  <input matInput [formControl]="f('bezugmoglichab')" type="date">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Bereits auf dem Markt angeboten?</mat-label>
                  <input matInput [formControl]="f('wurdedieimmobilie')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Energieausweis vorhanden?</mat-label>
                  <input matInput [formControl]="f('liegtbereits')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button matStepperPrevious>Zurück</button>
            <button mat-flat-button color="primary" matStepperNext>Weiter</button>
          </div>
        </mat-step>

        <!-- ── Step 4: Gebäude ───────────────────────────────────────── -->
        <mat-step label="Gebäude">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Bauweise & Zustand</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Bauweise</mat-label>
                  <input matInput [formControl]="f('bauweise')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Außenfassade</mat-label>
                  <input matInput [formControl]="f('aussenfassade')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Wärmedämmung</mat-label>
                  <input matInput [formControl]="f('warmedammung')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Baustil</mat-label>
                  <input matInput [formControl]="f('baustil')">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Keller</mat-label>
                  <input matInput [formControl]="f('keller')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Zustand</mat-label>
                  <input matInput [formControl]="f('zustand')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Elektrik aus Baujahr</mat-label>
                  <input matInput [formControl]="f('elektrikausbaujahr')" type="number">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Denkmalschutz</mat-label>
                  <input matInput [formControl]="f('denkmalschutz')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Erbbaurecht</mat-label>
                  <input matInput [formControl]="f('erbbaurecht')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button matStepperPrevious>Zurück</button>
            <button mat-flat-button color="primary" matStepperNext>Weiter</button>
          </div>
        </mat-step>

        <!-- ── Step 5: Ausstattung ───────────────────────────────────── -->
        <mat-step label="Ausstattung">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Einheit</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Balkon Anzahl</mat-label>
                  <input matInput [formControl]="f('balkonanzahl')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>FI-Schalter</mat-label>
                  <input matInput [formControl]="f('fischalter')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Etage</mat-label>
                  <input matInput [formControl]="f('etage')" type="number">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Etagenzahl gesamt</mat-label>
                  <input matInput [formControl]="f('etagenzahigesamt')" type="number" min="0">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Wohneinheiten gesamt</mat-label>
                  <input matInput [formControl]="f('anzahiwohneinheiten')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Wohneinheiten mtl.</mat-label>
                  <input matInput [formControl]="f('wohneinheiten')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Personenaufzug</mat-label>
                  <input matInput [formControl]="f('personenuafzug')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Garage</mat-label>
                  <input matInput [formControl]="f('garage')">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Gemeinschaftliche Nutzung</mat-label>
                  <input matInput [formControl]="f('gemeinschaftliche')">
                </mat-form-field>
              </div>

              <p class="form-section-title">Heizung & Energie</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Heizung</mat-label>
                  <input matInput [formControl]="f('heizung')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Befeuerung</mat-label>
                  <input matInput [formControl]="f('befeuereng')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Warmwasserversorgung</mat-label>
                  <input matInput [formControl]="f('warmwasserversorgung')">
                </mat-form-field>
              </div>

              <p class="form-section-title">Innenausstattung</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Bad mit Fenster</mat-label>
                  <input matInput [formControl]="f('badmitfenster')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Anzahl Badezimmer</mat-label>
                  <input matInput [formControl]="f('anzahlbadezimmer')" type="number" min="0">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Anzahl sep. WC</mat-label>
                  <input matInput [formControl]="f('wc')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Außenstellplatz</mat-label>
                  <input matInput [formControl]="f('aussenstellplatz')">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Boden</mat-label>
                  <input matInput [formControl]="f('boden')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Innentüren</mat-label>
                  <input matInput [formControl]="f('innenturen')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Küche mit Fenster</mat-label>
                  <input matInput [formControl]="f('kuchemitfenster')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Kabelanschluss</mat-label>
                  <input matInput [formControl]="f('kabelanschluss')">
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline" style="flex:2 1 320px">
                  <mat-label>Fenster (Beschreibung)</mat-label>
                  <textarea matInput [formControl]="f('fenster')" rows="3"></textarea>
                </mat-form-field>
              </div>

              <p class="form-section-title">Barrierefreiheit & Sonstiges</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Betreutes Wohnen</mat-label>
                  <input matInput [formControl]="f('betreuteswohnen')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Seniorengerechtes Wohnen</mat-label>
                  <input matInput [formControl]="f('seniorengerechtes')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Rollstuhlgerecht</mat-label>
                  <input matInput [formControl]="f('rollstuhlgerecht')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Teilung</mat-label>
                  <input matInput [formControl]="f('teilung')">
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button matStepperPrevious>Zurück</button>
            <button mat-flat-button color="primary" matStepperNext>Weiter</button>
          </div>
        </mat-step>

        <!-- ── Step 6: Lage & Notizen ────────────────────────────────── -->
        <mat-step label="Lage & Notizen">
          <mat-card>
            <mat-card-content>
              <p class="form-section-title">Lage</p>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Lage</mat-label>
                  <input matInput [formControl]="f('lage')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Verkehr</mat-label>
                  <input matInput [formControl]="f('verkehr')">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Fahrminuten bis Autobahn</mat-label>
                  <input matInput [formControl]="f('autobahnauffahrt')" type="number" min="0">
                  <span matSuffix>&nbsp;min</span>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Fußminuten bis ÖPNV</mat-label>
                  <input matInput [formControl]="f('haltestelle')" type="number" min="0">
                  <span matSuffix>&nbsp;min</span>
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline" style="flex:1 1 100%">
                  <mat-label>Infrastruktur</mat-label>
                  <textarea matInput [formControl]="f('infrastruktur')" rows="3"></textarea>
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline" style="flex:1 1 100%">
                  <mat-label>Absprache Fotos / Mieter</mat-label>
                  <textarea matInput [formControl]="f('absprachemitihnen')" rows="3"></textarea>
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
          <div class="step-actions">
            <button mat-button matStepperPrevious>Zurück</button>
            <button mat-flat-button color="primary" [disabled]="loading" (click)="submit()">
              {{ editId ? 'Änderungen speichern' : 'Speichern &amp; Senden' }}
            </button>
          </div>
        </mat-step>

      </mat-stepper>
    </div>
  `
})
export class ObjekterfassungComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  router = inject(Router);
  private route = inject(ActivatedRoute);
  private bp = inject(BreakpointObserver);

  loading = false;
  isMobile = false;
  editId: number | null = null;
  currentMobileStep = 0;

  @ViewChild('stepper') stepper!: MatStepper;

  form = this.fb.group({
    // Step 1
    termin: [''],
    immobilienberater: [''],
    herkunft: [''],
    // Step 2
    name1: [''],
    adresseobjekt: ['', Validators.required],
    telefon1: [''],
    email: [''],
    verwaltung: [''],
    wurdedieimmobilie: [''],
    liegtbereits: [''],
    // Step 3
    eigentumers: [null as number | null],
    stellplatz: [null as number | null],
    einbaukuche: [null as number | null],
    objektart: [''],
    baujahr: [null as number | null],
    wohnflache: [null as number | null],
    anzahizimmer: [null as number | null],
    nutzflache: [null as number | null],
    denkmalschutz: [''],
    nutzungsart: [''],
    grundstuckgrosse: [null as number | null],
    bezugmoglichab: [''],
    // Step 4
    bauweise: [''],
    aussenfassade: [''],
    warmedammung: [''],
    baustil: [''],
    keller: [''],
    zustand: [''],
    elektrikausbaujahr: [null as number | null],
    erbbaurecht: [''],
    // Step 5
    balkonanzahl: [null as number | null],
    fischalter: [''],
    etage: [null as number | null],
    etagenzahigesamt: [null as number | null],
    anzahiwohneinheiten: [null as number | null],
    wohneinheiten: [''],
    personenuafzug: [''],
    garage: [''],
    gemeinschaftliche: [''],
    heizung: [''],
    befeuereng: [''],
    warmwasserversorgung: [''],
    badmitfenster: [''],
    anzahlbadezimmer: [null as number | null],
    wc: [''],
    aussenstellplatz: [''],
    boden: [''],
    fenster: [''],
    innenturen: [''],
    kuchemitfenster: [''],
    kabelanschluss: [''],
    betreuteswohnen: [''],
    seniorengerechtes: [''],
    rollstuhlgerecht: [''],
    teilung: [''],
    // Step 6
    lage: [''],
    infrastruktur: [''],
    verkehr: [''],
    autobahnauffahrt: [null as number | null],
    haltestelle: [null as number | null],
    absprachemitihnen: ['']
  });

  f(name: string) {
    return this.form.get(name) as any;
  }

  ngOnInit(): void {
    this.bp.observe([Breakpoints.XSmall, Breakpoints.Small]).subscribe(r => {
      this.isMobile = r.matches;
    });
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.editId = +idParam;
      this.loading = true;
      this.api.getProperty(this.editId).subscribe({
        next: (prop) => {
          this.loading = false;
          // Patch form with all fields from the loaded property
          this.form.patchValue({
            termin: prop.termin ?? '',
            immobilienberater: prop.immobilienberater ?? '',
            herkunft: prop.herkunft ?? '',
            name1: prop.name1 ?? '',
            adresseobjekt: prop.adresseobjekt,
            telefon1: prop.telefon1 ?? '',
            email: prop.email ?? '',
            verwaltung: prop.verwaltung ?? '',
            wurdedieimmobilie: prop.wurdedieimmobilie ?? '',
            liegtbereits: prop.liegtbereits ?? '',
            eigentumers: prop.eigentumers,
            stellplatz: prop.stellplatz,
            einbaukuche: prop.einbaukuche,
            objektart: prop.objektart ?? '',
            baujahr: prop.baujahr,
            wohnflache: prop.wohnflache,
            anzahizimmer: prop.anzahizimmer,
            nutzflache: prop.nutzflache,
            denkmalschutz: prop.denkmalschutz ?? '',
            nutzungsart: prop.nutzungsart ?? '',
            grundstuckgrosse: prop.grundstuckgrosse,
            bezugmoglichab: prop.bezugmoglichab ?? '',
            bauweise: prop.bauweise ?? '',
            aussenfassade: prop.aussenfassade ?? '',
            warmedammung: prop.warmedammung ?? '',
            baustil: prop.baustil ?? '',
            keller: prop.keller ?? '',
            zustand: prop.zustand ?? '',
            elektrikausbaujahr: prop.elektrikausbaujahr,
            erbbaurecht: prop.erbbaurecht ?? '',
            balkonanzahl: prop.balkonanzahl,
            fischalter: prop.fischalter ?? '',
            etage: prop.etage,
            etagenzahigesamt: prop.etagenzahigesamt,
            anzahiwohneinheiten: prop.anzahiwohneinheiten,
            wohneinheiten: prop.wohneinheiten ?? '',
            personenuafzug: prop.personenuafzug ?? '',
            garage: prop.garage ?? '',
            gemeinschaftliche: prop.gemeinschaftliche ?? '',
            heizung: prop.heizung ?? '',
            befeuereng: prop.befeuereng ?? '',
            warmwasserversorgung: prop.warmwasserversorgung ?? '',
            badmitfenster: prop.badmitfenster ?? '',
            anzahlbadezimmer: prop.anzahlbadezimmer,
            wc: prop.wc ?? '',
            aussenstellplatz: prop.aussenstellplatz ?? '',
            boden: prop.boden ?? '',
            fenster: prop.fenster ?? '',
            innenturen: prop.innenturen ?? '',
            kuchemitfenster: prop.kuchemitfenster ?? '',
            kabelanschluss: prop.kabelanschluss ?? '',
            betreuteswohnen: prop.betreuteswohnen ?? '',
            seniorengerechtes: prop.seniorengerechtes ?? '',
            rollstuhlgerecht: prop.rollstuhlgerecht ?? '',
            teilung: prop.teilung ?? '',
            lage: prop.lage ?? '',
            infrastruktur: prop.infrastruktur ?? '',
            verkehr: prop.verkehr ?? '',
            autobahnauffahrt: prop.autobahnauffahrt,
            haltestelle: prop.haltestelle,
            absprachemitihnen: prop.absprachemitihnen ?? ''
          });
        },
        error: () => {
          this.loading = false;
          this.snack.open('Objekt konnte nicht geladen werden.', 'OK', { duration: 5000 });
          this.router.navigate(['/objekte']);
        }
      });
    }
  }

  submit(): void {
    if (this.form.get('adresseobjekt')!.invalid) {
      this.snack.open('Bitte Adresse Objekt eingeben.', 'OK', { duration: 4000 });
      return;
    }

    this.loading = true;
    const raw = this.form.getRawValue();
    const payload: any = {};
    for (const [k, v] of Object.entries(raw)) {
      payload[k] = v === '' ? null : v;
    }

    const request$ = this.editId
      ? this.api.updateProperty(this.editId, payload)
      : this.api.createProperty(payload);

    request$.subscribe({
      next: (res) => {
        this.loading = false;
        const msg = this.editId
          ? `Objekt #${res.id} aktualisiert.`
          : `Objekt gespeichert. onOffice-Sync: ${res.status}`;
        this.snack.open(msg, 'OK', { duration: 5000, panelClass: ['snack-success'] });
        this.router.navigate(['/objekte']);
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message ?? err?.message ?? 'Unbekannter Fehler';
        this.snack.open(`Fehler: ${msg}`, 'OK', { duration: 8000, panelClass: ['snack-error'] });
      }
    });
  }
}

