/**
 * Single source of truth for all property-form dropdown options.
 * Values match the onOffice API permittedvalues keys exactly.
 * Import these constants wherever options are needed (form, review, etc.).
 */
import { SelectOption } from './step-form-shell/step-form.types';

export type { SelectOption };

// ── Objektart (onOffice: objektart) ───────────────────────────────────────────
export const OBJEKTART_OPTIONS: SelectOption[] = [
  { value: 'ind_Schl_3089',                label: 'Hotel Bestand' },
  { value: 'zimmer',                       label: 'Zimmer' },
  { value: 'haus',                         label: 'Haus' },
  { value: 'wohnung',                      label: 'Wohnung' },
  { value: 'grundstueck',                  label: 'Grundstück' },
  { value: 'buero_praxen',                 label: 'Büro/Praxen' },
  { value: 'einzelhandel',                 label: 'Laden/Einzelhandel' },
  { value: 'gastgewerbe',                  label: 'Gastgewerbe' },
  { value: 'hallen_lager_prod',            label: 'Hallen/Lager/Produktion' },
  { value: 'land_und_forstwirtschaft',     label: 'Land/Forstwirtschaft' },
  { value: 'freizeitimmbilien_gewerblich', label: 'Freizeitimmobilie (gewerblich)' },
  { value: 'sonstige',                     label: 'Sonstige' },
];

// ── Objekttyp (internal classification — no onOffice field) ──────────────────
export const OBJEKTTYP_OPTIONS: Record<string, SelectOption[]> = {
  ind_Schl_3089: [],
  zimmer: [
    { value: 'zimmer', label: 'Zimmer' },
  ],
  haus: [
    { value: 'einfamilienhaus',    label: 'Einfamilienhaus' },
    { value: 'mehrfamilienhaus',   label: 'Mehrfamilienhaus' },
    { value: 'bungalow',           label: 'Bungalow' },
    { value: 'villa',              label: 'Villa' },
    { value: 'reihenhaus',         label: 'Reihenhaus' },
    { value: 'reihenmittelhaus',   label: 'Reihenmittelhaus' },
    { value: 'reihenendhaus',      label: 'Reihenendhaus' },
    { value: 'doppelhaushaelfte',  label: 'Doppelhaushälfte' },
    { value: 'stadthaus',          label: 'Stadthaus' },
    { value: 'zweifamilienhaus',   label: 'Zweifamilienhaus' },
    { value: 'ferienhaus',         label: 'Ferienhaus' },
    { value: 'berghuette',         label: 'Berghütte' },
    { value: 'schloss',            label: 'Schloss' },
    { value: 'herrenhaus',         label: 'Herrenhaus' },
    { value: 'besondereImmobilie', label: 'Besondere Immobilie' },
    { value: 'sonstige',           label: 'Sonstige' },
  ],
  wohnung: [
    { value: 'erdgeschosswohnung',  label: 'Erdgeschosswohnung' },
    { value: 'etagenwohnung',       label: 'Etagenwohnung' },
    { value: 'dachgeschosswohnung', label: 'Dachgeschosswohnung' },
    { value: 'maisonette',          label: 'Maisonette' },
    { value: 'loft',                label: 'Loft/Studio/Atelier' },
    { value: 'penthouse',           label: 'Penthouse' },
    { value: 'terrasse',            label: 'Terrassenwohnung' },
    { value: 'souterrain',          label: 'Souterrainwohnung' },
    { value: 'apartment',           label: 'Apartment' },
    { value: 'ferienwohnung',       label: 'Ferienwohnung' },
    { value: 'wohnanlage',          label: 'Wohnanlage' },
    { value: 'sonstige',            label: 'Sonstige' },
  ],
  grundstueck: [
    { value: 'wohngrundst',      label: 'Wohngrundstück' },
    { value: 'gewerbegrundst',   label: 'Gewerbegrundstück' },
    { value: 'industriegrundst', label: 'Industriegrundstück' },
    { value: 'landwgrundst',     label: 'Land-/Forstwirtschaftliches Grundstück' },
    { value: 'freizeit',         label: 'Freizeitgrundstück' },
    { value: 'sonstiges',        label: 'Sonstiges' },
  ],
  buero_praxen: [
    { value: 'bueroflaeche',   label: 'Bürofläche' },
    { value: 'buerohaus',      label: 'Bürohaus' },
    { value: 'buerozentrum',   label: 'Bürozentrum' },
    { value: 'praxis',         label: 'Praxis' },
    { value: 'praxishaus',     label: 'Praxishaus' },
    { value: 'loft',           label: 'Loft/Atelier' },
    { value: 'shared_office',  label: 'Shared Office/Co-Working' },
    { value: 'sonstige',       label: 'Sonstige' },
  ],
  einzelhandel: [
    { value: 'ladenlokal',           label: 'Ladenlokal' },
    { value: 'einzelhandelszentrum', label: 'Einzelhandelszentrum' },
    { value: 'verbrauchermarkt',     label: 'Verbrauchermarkt' },
    { value: 'kiosk',                label: 'Kiosk' },
    { value: 'ausstellungsflaeche',  label: 'Ausstellungsfläche' },
    { value: 'sonstige',             label: 'Sonstige' },
  ],
  gastgewerbe: [
    { value: 'gaststaette', label: 'Gaststätte' },
    { value: 'pensionen',   label: 'Pension' },
    { value: 'hotel',       label: 'Hotel' },
    { value: 'weitere',     label: 'Weitere' },
  ],
  hallen_lager_prod: [
    { value: 'halle',         label: 'Halle' },
    { value: 'industriehalle',label: 'Industriehalle' },
    { value: 'lager',         label: 'Lager' },
    { value: 'lagerflaeche',  label: 'Lagerfläche' },
    { value: 'produktion',    label: 'Produktion' },
    { value: 'werkstatt',     label: 'Werkstatt' },
    { value: 'service',       label: 'Service' },
    { value: 'sonstige',      label: 'Sonstige' },
  ],
  land_und_forstwirtschaft: [
    { value: 'landwirtschaft',  label: 'Landwirtschaftlicher Betrieb' },
    { value: 'forstwirtschaft', label: 'Forstwirtschaft' },
    { value: 'jagdforst',       label: 'Jagd/Forst' },
    { value: 'weinbau',         label: 'Weinbau' },
    { value: 'sonstige',        label: 'Sonstige' },
  ],
  freizeitimmbilien_gewerblich: [
    { value: 'sportanlage',      label: 'Sportanlage' },
    { value: 'freizeitanlage',   label: 'Freizeitanlage' },
    { value: 'vergnuegungspark', label: 'Vergnügungspark' },
    { value: 'sonstige',         label: 'Sonstige' },
  ],
  sonstige: [
    { value: 'parkhaus',   label: 'Parkhaus' },
    { value: 'pflegeheim', label: 'Pflegeheim' },
    { value: 'tankstelle', label: 'Tankstelle' },
    { value: 'sonstige',   label: 'Sonstige' },
  ],
};

// ── Nutzungsart (onOffice: nutzungsart) ───────────────────────────────────────
export const NUTZUNGSART_OPTIONS: SelectOption[] = [
  { value: 'wohnen',  label: 'Wohnen' },
  { value: 'gewerbe', label: 'Gewerbe' },
  { value: 'anlage',  label: 'Anlage' },
  { value: 'waz',     label: 'WAZ (Wohnen auf Zeit)' },
];

// ── Land (onOffice: land) ─────────────────────────────────────────────────────
export const LAND_OPTIONS: SelectOption[] = [
  { value: 'AUT', label: 'Österreich' },
  { value: 'BEL', label: 'Belgien' },
  { value: 'DEU', label: 'Deutschland' },
  { value: 'FRA', label: 'Frankreich' },
];

// ── Immobilienherkunft (onOffice: immobilienherkunft) ─────────────────────────
export const IMMOBILIENHERKUNFT_OPTIONS: SelectOption[] = [
  { value: 'besichtigung_bestandsobjekt', label: 'Besichtigung Bestandsobjekt' },
  { value: 'privatkontakt',              label: 'Freund/Privatkontakt' },
  { value: 'ladenlokal',                 label: 'Ladenlokal "Walk-In"' },
  { value: 'facebook',                   label: 'Facebook' },
  { value: 'bestandskunde',              label: 'Bestandskunde' },
  { value: 'schild',                     label: 'Schild' },
  { value: 'chiffre',                    label: 'Chiffre' },
  { value: 'messe',                      label: 'Messe' },
  { value: 'tippgeber',                  label: 'Tippgeber' },
  { value: 'gemeinschaftsgeschäft',      label: 'Gemeinschaftsgeschäft' },
  { value: 'zeitung',                    label: 'Zeitung' },
  { value: 'kaltakquise',                label: 'Kaltakquise' },
  { value: 'suchanzeigen',               label: 'Suchanzeigen' },
];

// ── Bauweise (internal — no onOffice field) ───────────────────────────────────
export const BAUWEISE_OPTIONS: SelectOption[] = [
  { value: 'massiv',     label: 'Massiv' },
  { value: 'fertighaus', label: 'Fertighaus' },
  { value: 'ziegelbau',  label: 'Ziegelbau' },
  { value: 'holzbau',    label: 'Holzbau' },
  { value: 'sonstiges',  label: 'Sonstiges' },
];

// ── Zustand (onOffice: zustand) ───────────────────────────────────────────────
export const ZUSTAND_OPTIONS: SelectOption[] = [
  { value: 'abrissobjekt',            label: 'Abrissobjekt' },
  { value: 'baufaellig',              label: 'Baufällig' },
  { value: 'entkernt',                label: 'Entkernt' },
  { value: 'projektiert',             label: 'Projektiert' },
  { value: 'neuwertig',               label: 'Neuwertig' },
  { value: 'vollstaendig_renoviert',  label: 'Vollständig renoviert' },
  { value: 'renovierungsbeduerftig',  label: 'Renovierungsbedürftig' },
  { value: 'modernisiert',            label: 'Modernisiert' },
  { value: 'rohbau',                  label: 'Rohbau' },
  { value: 'erstbezug',               label: 'Erstbezug' },
  { value: 'gepflegt',                label: 'Gepflegt' },
  { value: 'saniert',                 label: 'Saniert' },
  { value: 'nach_vereinbarung',       label: 'Nach Vereinbarung' },
  { value: 'erstbezug_nach_sanierung',label: 'Erstbezug nach Sanierung' },
];

// ── Unterkellert (onOffice: unterkellert) ─────────────────────────────────────
export const UNTERKELLERT_OPTIONS: SelectOption[] = [
  { value: 'JA',   label: 'Ja' },
  { value: 'NEIN', label: 'Nein' },
  { value: 'TEIL', label: 'Teilweise' },
];

// ── Fahrstuhl (onOffice: fahrstuhl — single select) ───────────────────────────
export const FAHRSTUHL_OPTIONS: SelectOption[] = [
  { value: 'personen',       label: 'Personenaufzug' },
  { value: 'lasten',         label: 'Lastenfahrstuhl' },
  { value: 'kein_fahrstuhl', label: 'Kein Fahrstuhl' },
];

// ── Heizungsart (onOffice: heizungsart) ───────────────────────────────────────
export const HEIZUNGSART_OPTIONS: SelectOption[] = [
  { value: 'zentral',             label: 'Zentralheizung' },
  { value: 'etage',               label: 'Etagenheizung' },
  { value: 'fern',                label: 'Fernwärme' },
  { value: 'waermepumpe',         label: 'Wärmepumpe' },
  { value: 'fussboden',           label: 'Fußbodenheizung' },
  { value: 'gas',                 label: 'Gasheizung' },
  { value: 'ofen',                label: 'Ofenheizung' },
  { value: 'nachtspeicherheizung',label: 'Nachtspeicherheizung' },
  { value: 'block',               label: 'Blockheizkraftwerk' },
  { value: 'zentral_oel',         label: 'Zentralheizung (Öl)' },
  { value: 'electricHeating',     label: 'Elektro-Heizung' },
  { value: 'woodPelletHeating',   label: 'Holz-Pelletheizung' },
  { value: 'solarHeating',        label: 'Solar-Heizung' },
  { value: 'keineAngabe',         label: 'Keine Angabe' },
];

// ── Energieausweistyp (onOffice: energieausweistyp) ───────────────────────────
export const ENERGIEAUSWEISTYP_OPTIONS: SelectOption[] = [
  { value: 'Endenergiebedarf',          label: 'Bedarfsausweis' },
  { value: 'Energieverbrauchskennwert', label: 'Verbrauchsausweis' },
  { value: 'Bedarfsausweis Gewerbe',    label: 'Bedarfsausweis Gewerbe' },
  { value: 'Verbrauchsausweis Gewerbe', label: 'Verbrauchsausweis Gewerbe' },
  { value: 'es besteht keine Pflicht!', label: 'Es besteht keine Pflicht' },
  { value: 'ohne Energieausweis',       label: 'Ohne Energieausweis' },
  { value: 'liegtZurBesichtigungVor',   label: 'Liegt zur Besichtigung vor' },
];

// ── Energietraeger (onOffice: energietraeger) ─────────────────────────────────
export const ENERGIETRAEGER_OPTIONS: SelectOption[] = [
  { value: 'wasser-elektro',                         label: 'Ergänzendes dezentrales Warmwasser' },
  { value: 'solar',                                  label: 'Solar' },
  { value: 'pelletheizung',                          label: 'Pelletheizung' },
  { value: 'pellet',                                 label: 'Pellet' },
  { value: 'oel',                                    label: 'Öl' },
  { value: 'luftwp',                                 label: 'Luft/Wasser Wärmepumpe' },
  { value: 'kohle',                                  label: 'Kohle' },
  { value: 'gas',                                    label: 'Gas' },
  { value: 'fernwaerme',                             label: 'Fernwärme' },
  { value: 'erdwaerme',                              label: 'Erdwärme' },
  { value: 'elektro',                                label: 'Elektro' },
  { value: 'block',                                  label: 'Blockheizkraftwerk' },
  { value: 'alternativ',                             label: 'Alternativ' },
  { value: 'acidGas',                                label: 'Erdgas leicht' },
  { value: 'sourGas',                                label: 'Erdgas schwer' },
  { value: 'fluessiggas',                            label: 'Flüssiggas' },
  { value: 'steamDistrictHeating',                   label: 'Fernwärme Dampf' },
  { value: 'holz',                                   label: 'Holz' },
  { value: 'localHeating',                           label: 'Nahwärme' },
  { value: 'heatSupply',                             label: 'Wärmelieferung' },
  { value: 'bioEnergy',                              label: 'Bioenergie' },
  { value: 'windEnergy',                             label: 'Windenergie' },
  { value: 'waterEnergy',                            label: 'Wasserenergie' },
  { value: 'environmentalThermalEnergy',             label: 'Umweltwärme' },
  { value: 'combinedHeatAndPowerFossilFuels',        label: 'KWK fossil' },
  { value: 'combinedHeatAndPowerRenewableEnergy',    label: 'KWK erneuerbar' },
  { value: 'combinedHeatAndPowerRegenerativeEnergy', label: 'KWK regenerativ' },
  { value: 'combinedHeatAndPowerBioEnergy',          label: 'KWK Bio' },
];

// ── EnergyClass (onOffice: energyClass) ───────────────────────────────────────
export const ENERGY_CLASS_OPTIONS: SelectOption[] = [
  { value: 'A+', label: 'A+' },
  { value: 'A',  label: 'A' },
  { value: 'B',  label: 'B' },
  { value: 'C',  label: 'C' },
  { value: 'D',  label: 'D' },
  { value: 'E',  label: 'E' },
  { value: 'F',  label: 'F' },
  { value: 'G',  label: 'G' },
  { value: 'H',  label: 'H' },
];

