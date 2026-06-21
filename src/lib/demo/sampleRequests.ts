// ──────────────────────────────────────────────────────────────────────────
// Demo sample requests. Used by the seed script and the "Beispiel laden"
// buttons in the UI. Realistic German B2B inquiries covering edge cases.
// ──────────────────────────────────────────────────────────────────────────
import type { RequestSource } from '../types';

export interface SampleRequest {
  key: string;
  title: string;
  source: RequestSource;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    key: 'metallrohr',
    title: 'Metallrohr-Anfrage (Edelstahl)',
    source: 'EMAIL',
    text: `Betreff: Anfrage Edelstahlrohre

Sehr geehrte Damen und Herren,

wir benötigen ein Angebot über nahtlose Edelstahlrohre.

Firma: Mustermann Anlagenbau GmbH
Ansprechpartner: Herr Thomas Berger
E-Mail: t.berger@mustermann-anlagenbau.de
Telefon: +49 711 4567890

Material: Edelstahl 1.4571 (V4A)
Abmessung: Ø 42,4 x 2,6 mm
Länge: 6000 mm
Menge: 120 Stück
Norm: DIN EN 10216-5
Oberfläche: geschliffen, Korn 240
Liefertermin: 15.08.2026

Bitte mit Abnahmeprüfzeugnis 3.1.

Mit freundlichen Grüßen
Thomas Berger`,
  },
  {
    key: 'handwerker',
    title: 'Handwerker-Anfrage (Geländer)',
    source: 'EMAIL',
    text: `Hallo zusammen,

mein Name ist Jürgen Klein von der Klein Metallbau GbR.
Ich bräuchte für ein Treppengeländer folgende Profile:

- Flachstahl S235JR, 40 x 8 mm, Länge 6 m, 25 Stangen
- dazu passende Rundrohre Durchmesser 33,7 mm, Wandstärke 2,0 mm

Verzinkt wäre super. Wird Anfang Mai gebraucht.

Telefon erreichen Sie mich unter 0170 1234567.
Mail: kleinmetallbau@web.de

Viele Grüße
Jürgen Klein`,
  },
  {
    key: 'maschinenbau',
    title: 'Maschinenbau-Anfrage (Drehteile)',
    source: 'TEXT',
    text: `Anfrage Nr. 2026-0815

Kunde: Präzisionstechnik Hoffmann AG
Ansprechpartner: Frau Dr. Sabine Wolf
E-Mail: s.wolf@hoffmann-praezision.de
Tel.: 089 / 99 88 77 0

Werkstoff: Aluminium AlMg3
Durchmesser: 50 mm
Länge: 250 mm
Menge: 500 Stück
Toleranz: ISO 2768-m
Zeichnung liegt bei (Zng. 4711-A).
Liefertermin: KW 32/2026

Bemerkung: Teile müssen entgratet und gewaschen sein.`,
  },
  {
    key: 'unvollstaendig',
    title: 'Unvollständige Anfrage',
    source: 'TEXT',
    text: `Guten Tag,

können Sie mir bitte ein paar Edelstahlbleche anbieten?
Brauche so 2-3 mm Dicke.

Danke!`,
  },
  {
    key: 'chaotisch',
    title: 'Chaotische E-Mail',
    source: 'EMAIL',
    text: `fwd: re: AW: rohre!!!

hi also wie telefonisch besprochen brauchen wir die rohre asap
material is glaub 1.4301 oder so (v2a halt)... 60,3x2,9 ca 40 stk
länge 3m reicht. ach und für die andere baustelle nochmal 20 stück
in DN50.

liefern bis nächste woche wäre top sonst wirds eng auf der baustelle
firma is übrigens Bauer & Söhne KG, ruf mich an 0151/2345678
gruß
m. bauer
bauer-soehne@gmx.de`,
  },
];

export const SAMPLE_BY_KEY: Record<string, SampleRequest> = SAMPLE_REQUESTS.reduce(
  (acc, s) => {
    acc[s.key] = s;
    return acc;
  },
  {} as Record<string, SampleRequest>,
);
