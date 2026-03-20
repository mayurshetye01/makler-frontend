# Frontend UI Research — Makler MVP

## Overview

The Angular frontend is a simple, single-agent internal tool. No login screen for the MVP.
The agent uses this app on a laptop in the field (tablet-friendly is a bonus, not a must).
Language of all labels and buttons: **German**.

---

## Tech Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Angular 17+ (standalone components) | Already decided |
| Styling | Angular Material (mat-form-field, mat-card, mat-stepper) | Clean, accessible out of the box — no custom CSS needed for MVP |
| HTTP | Angular HttpClient | Calls Spring Boot on `http://localhost:8080` |
| Routing | Angular Router | 3 routes total |
| State | Local component state (no NgRx) | MVP is simple enough |

---

## Application Shell

### Top Navigation Bar

A simple `mat-toolbar` pinned to the top. Dark blue (`#1565C0`) background, white text.

```
[ 🏠  Traumimmobilien Projekt ]    [ Objekterfassung ]  [ Verträge ]  [ Dokumente ]
```

- **Logo / title** on the left — clicking it goes to the dashboard.
- **Three nav links** on the right:
  - *Objekterfassung* → `/objekterfassung`
  - *Verträge* → `/vertraege`
  - *Dokumente* → `/dokumente`
- No hamburger menu for MVP. Mobile users will need to scroll the nav bar.

### Footer

A single line: `© 2026 Traumimmobilien Projekt — Nur für internen Gebrauch.`

---

## Page 1 — Dashboard `/` (Home)

A minimal landing page with three `mat-card` tiles in a row:

```
┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐
│  🏡 Objekte        │  │  📄 Verträge        │  │  ✍️ Dokumente       │
│  [ n erfasst ]     │  │  [ n versendet ]    │  │  [ n offen ]       │
│  ──────────────    │  │  ──────────────     │  │  ──────────────    │
│  Neues Objekt      │  │  Neuen Vertrag      │  │  Dokument senden   │
│  erfassen →        │  │  erstellen →        │  │  →                 │
└────────────────────┘  └────────────────────┘  └────────────────────┘
```

Counts are loaded from the API on page init. Clicking the CTA button navigates to the respective form.

---

## Page 2 — Objekterfassung `/objekterfassung`

### Purpose
The agent walks through the property and fills in all details. On submit, the backend saves the record to Postgres and attempts to sync to onOffice (DB-first pattern).

### Layout
A `mat-stepper` (linear, horizontal) with **6 steps** — one section per logical grouping. This avoids one endless scroll of 60+ fields and mirrors how the agent naturally walks through the property.

The step titles (shown as step labels in the stepper):

| # | Step label | Fields |
|---|---|---|
| 1 | **Basis** | Termin, Immobilienberater, Herkunft/Tippgeber |
| 2 | **Eigentümer** | Name, Adresse Objekt, Telefon Privat, E-Mail, Verwaltung |
| 3 | **Preise & Typ** | Preisvorstellung, Preis inkl. Stellplatz, Preis inkl. Einbauküche, Objektart, Baujahr, Wohnfläche (m²), Anzahl Zimmer, Nutzfläche (m²), Grundstücksgröße (m²), Nutzungsart, Bezug möglich ab, Bereits auf dem Markt?, Energieausweis vorhanden? |
| 4 | **Gebäude** | Bauweise, Außenfassade, Wärmedämmung, Baustil, Keller, Zustand, Elektrik aus Baujahr, Denkmalschutz, Erbbaurecht |
| 5 | **Ausstattung** | Balkon Anzahl, FI-Schalter, Etage, Etagenzahl gesamt, Anzahl Wohneinheiten gesamt, Wohneinheiten mtl., Personenaufzug, Garage, Gemeinschaftliche Nutzung, Heizung, Befeuerung, Warmwasserversorgung, Bad mit Fenster, Anzahl Badezimmer, Anzahl sep. WC, Außenstellplatz, Boden, Fenster (textarea), Innentüren, Küche mit Fenster, Kabelanschluss, Betreutes Wohnen, Seniorengerechtes Wohnen, Rollstuhlgerecht, Teilung |
| 6 | **Lage & Notizen** | Lage, Infrastruktur (textarea), Verkehr, Fahrminuten Autobahn, Fußminuten ÖPNV-Haltestelle, Absprache Fotos (textarea) |

### Field Details

- All fields are `mat-form-field` with `appearance="outline"`.
- Text fields → `matInput`.
- Numeric fields (Baujahr, Zimmer, m², Preise) → `matInput type="number"`.
- Textarea fields (Fenster, Infrastruktur, Absprache) → `matInput matTextareaAutosize`.
- The only **required** field is *Adresse Objekt* — everything else is optional (mirrors MVP scope).
- Currency fields (Preise) show a `€` suffix using `matSuffix`.
- Area fields (Wohnfläche, Nutzfläche, Grundstücksgröße) show `m²` as a suffix.
- Fields match exactly the `name=` attributes of the original WordPress form → same names used in `PropertyRequest.java`.

### Step Navigation
- Each step has a `Weiter` (Next) and `Zurück` (Back) button.
- The final step has `Zurück` and `Speichern & Senden` (submit).

### Submit Behaviour

1. POST `http://localhost:8080/api/properties` with the full form payload.
2. Show a `mat-progress-bar` while the request is in flight.
3. On success → show a green `mat-snack-bar`: *"Objekt gespeichert. onOffice-Sync: [status]"*.
4. On error → show a red `mat-snack-bar` with the error message from the backend.
5. After success, navigate to `/objekterfassung` (reset form, ready for the next property).

---

## Page 3 — Verträge `/vertraege`

### Purpose
The agent sends a Maklervertrag (brokerage contract) to the seller for e-signature via Skribble. Also shows a list of all previously sent contracts with their current status.

### Layout — Two-panel view

**Top half:** A `mat-card` containing the send form.
**Bottom half:** A `mat-table` listing all sent contracts.

### Send Form Fields

These mirror the `MaklerVertragRequest.java` and the original HTML form:

| Section | Fields |
|---|---|
| **Auftraggeber (Verkäufer)** | Vor/Zuname bzw. Firma (textarea), Straße + Hausnummer, Postleitzahl, Ort, Legitimationsdokument (Ausweis Nr.), Geburtsdatum/-ort, Staatsangehörigkeit |
| **Objekt** | Dropdown: Objekt auswählen (loads from `GET /api/properties`), Objektart, Grundbuch/Band/Blatt/Flur Nr., Postleitzahl + Straße + Hausnummer (object address in contract) |
| **Vertrag** | Angestrebter Verkaufspreis (€), Vertragslaufzeit bis (date), Zusätzliche Vereinbarungen (textarea), Ort/Datum |
| **Widerrufsbelehrung** | E-Mail Adresse (seller), Anmerkungen (textarea), Bestellt am, Name des Verbrauchers, Anschrift des Verbrauchers (textarea), Datum |
| **Pflichtangaben** | Eintragung im Handelsregister, Berufshaftpflichtversicherung |

All fields are `mat-form-field appearance="outline"`. Required fields: Vor/Zuname, E-Mail, Objekt (dropdown).

**Submit button:** `Vertrag per E-Signatur versenden` (blue, full-width).

### Submit Behaviour

1. POST `http://localhost:8080/api/vertraege/send`.
2. Loading spinner shown on button.
3. On success → green snackbar: *"Maklervertrag wurde an [email] versendet. Skribble-ID: [id]"*.
4. On error → red snackbar with error text.
5. Table refreshes automatically after success.

### Contracts Table (bottom half)

Columns: **ID | Verkäufer | Objekt | Status | Erstellt am | Aktionen**

- Status shown as a colour-coded `mat-chip`: `PENDING` (amber), `SIGNED` (green), `DECLINED` (red).
- Aktionen: a single icon button `👁` to open a detail dialog (future) — for MVP it can be a disabled placeholder.
- Table supports basic sorting by clicking column headers.
- Paginator: `mat-paginator` with 10 rows per page.

---

## Page 4 — Dokumente (Kaufabsichtserklärung) `/dokumente`

### Purpose
Once a buyer has verbally agreed, the agent sends them the Kaufabsichtserklärung PDF for e-signature. This page also shows the status of all sent documents.

### Layout — Same two-panel pattern as Verträge

**Top half:** Send form.
**Bottom half:** Documents table.

### Send Form Fields

Minimal by design — the backend fills the PDF template from the linked property:

| Field | Type | Notes |
|---|---|---|
| Objekt auswählen | `mat-select` dropdown | Loads from `GET /api/properties`; displays address + Objektart |
| Name des Käufers | `matInput` text | Maps to `buyerName` |
| E-Mail des Käufers | `matInput` email | Maps to `buyerEmail` |

All three fields are required.

**Submit button:** `Kaufabsichtserklärung versenden` (blue, full-width).

### Submit Behaviour

1. POST `http://localhost:8080/api/documents/send` with `{ propertyId, buyerName, buyerEmail }`.
2. Loading spinner on button.
3. On success → green snackbar: *"Dokument an [email] versendet. Signatur-Status: AUSSTEHEND."*
4. On error → red snackbar.
5. Table refreshes.

### Documents Table (bottom half)

Columns: **ID | Käufer | E-Mail | Objekt | Status | Erstellt am**

- Status chips: `PENDING` (amber) → `SIGNED` (green) / `DECLINED` (red).
- Status is updated by Skribble webhook hitting the backend; the table re-fetches every 30 seconds (simple polling via `interval(30000)` — no websockets for MVP).
- No actions column for MVP (future: resend, download PDF).

---

## Shared UX Decisions

| Decision | Choice | Reasoning |
|---|---|---|
| Form validation | Angular Reactive Forms + Validators | Clear error messages under each field |
| Error display | `mat-error` inside each `mat-form-field` | Consistent with Material UX |
| API errors | `MatSnackBar` bottom-right, red | Visible but non-blocking |
| Loading states | `mat-progress-bar` below toolbar or spinner on submit button | Simple |
| Date inputs | `matInput type="date"` (HTML native) | Avoids `mat-datepicker` complexity for MVP |
| Currency prefix | `matPrefix` with `€` symbol | |
| Empty states | "Noch keine Einträge vorhanden." as table row | |
| Scroll on long forms | Native browser scroll — no virtual scroll | Simplest approach |
| No confirmations | Submit immediately, undo via snackbar is sufficient | MVP only |

---

## Angular Project Structure (planned)

```
makler-frontend/
├── src/
│   ├── app/
│   │   ├── app.component.ts         ← shell (toolbar + router-outlet)
│   │   ├── app.routes.ts            ← 4 routes
│   │   ├── core/
│   │   │   └── api.service.ts       ← all HTTP calls in one place
│   │   ├── dashboard/
│   │   │   └── dashboard.component.ts
│   │   ├── objekterfassung/
│   │   │   └── objekterfassung.component.ts   ← stepper form
│   │   ├── vertraege/
│   │   │   └── vertraege.component.ts         ← send form + table
│   │   └── dokumente/
│   │       └── dokumente.component.ts         ← send form + table
│   ├── environments/
│   │   └── environment.ts           ← apiUrl: 'http://localhost:8080'
│   └── styles.scss                  ← global: @use '@angular/material/theming'
└── angular.json
```

---

## API Endpoints Used by the Frontend

| Frontend action | Method + URL | Backend |
|---|---|---|
| Load all properties (for dropdown) | `GET /api/properties` | PropertyController |
| Create new property | `POST /api/properties` | PropertyController |
| Load all Verträge | `GET /api/vertraege` | MaklerVertragController |
| Send Maklervertrag | `POST /api/vertraege/send` | MaklerVertragController |
| Load Verträge by property | `GET /api/vertraege/by-property/{id}` | MaklerVertragController |
| Load all documents | `GET /api/documents` | DocumentController |
| Send Kaufabsichtserklärung | `POST /api/documents/send` | DocumentController |

---

## What Is NOT in Scope for the MVP Frontend

- Authentication / login page
- File uploads (photos)
- PDF preview / download
- Push notifications for signature status (polling is enough)
- Mobile-optimised layout (tablet landscape is sufficient)
- i18n / language switcher (German only)
- Dark mode

---

## Checklist (current state)

### Backend
- [x] Property entity, controller, service, repository
- [x] PropertyRequest / PropertyResponse DTOs
- [x] onOffice stub client with DB-first fallback
- [x] MaklerVertrag entity, controller, service, repository (feature branch)
- [x] Document entity, controller, service, repository
- [x] SkribbleClient
- [x] WebhookController (`POST /api/webhooks/skribble`)
- [ ] Wire real onOffice HMAC logic (waiting for API credentials)

### Frontend
- [ ] Angular project scaffold (`ng new`)
- [ ] App shell (toolbar + routing)
- [ ] Dashboard page
- [ ] Objekterfassung stepper form
- [ ] Verträge page (form + table)
- [ ] Dokumente page (form + table)
- [ ] API service (shared HttpClient calls)
- [ ] Environment config pointing to `localhost:8080`

