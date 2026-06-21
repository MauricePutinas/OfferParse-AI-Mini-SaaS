import type { Metadata } from 'next';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Icons } from '@/components/ui/icons';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/ui/logo';
import { ConfidenceMeter } from '@/components/app/ConfidenceMeter';
import { PricingCards } from '@/components/PricingCards';

export const metadata: Metadata = {
  title: 'OfferParse AI – Anfragen automatisch in Angebotsdaten verwandeln',
  description:
    'OfferParse erkennt aus E-Mails, PDFs und Rohtexten automatisch Kunde, Material, Maße, Menge, Liefertermin und Normen – und markiert fehlende Angaben. Kein Setup, sofort einsatzbereit.',
};

// ──────────────────────────────────────────────────────────────────────────
// Marketing-Landingpage (Server Component)
// ──────────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { href: '#funktionen', label: 'Funktionen' },
  { href: '#beispiel', label: 'Beispiel' },
  { href: '#preise', label: 'Preise' },
];

const TRUST = [
  { icon: 'zap' as const, label: 'Kein Setup nötig' },
  { icon: 'shield' as const, label: 'DSGVO-freundlich' },
  { icon: 'checkCircle' as const, label: 'Sofort einsatzbereit' },
];

const PAINS = [
  {
    icon: 'mail' as const,
    title: 'Anfragen kommen chaotisch rein',
    text: 'Per E-Mail, als PDF-Anhang, als Foto oder hastig getippter Text – jede Anfrage sieht anders aus und muss erst entziffert werden.',
  },
  {
    icon: 'clock' as const,
    title: 'Manuelles Abtippen frisst Zeit',
    text: 'Maße, Mengen und Kontaktdaten von Hand in Formulare oder die ERP-Maske zu übertragen kostet täglich wertvolle Minuten – und das pro Anfrage.',
  },
  {
    icon: 'alert' as const,
    title: 'Wichtige Angaben fehlen oft',
    text: 'Norm vergessen, Wandstärke unklar, Liefertermin offen? Lückenhafte Anfragen führen zu Rückfragen, Verzögerungen und teuren Fehlern im Angebot.',
  },
];

const AFTER_FIELDS: { label: string; value: string; icon: keyof typeof Icons; missing?: boolean }[] = [
  { label: 'Firma', value: 'Bauer & Söhne KG', icon: 'building' },
  { label: 'E-Mail', value: 'bauer-soehne@gmx.de', icon: 'mail' },
  { label: 'Telefon', value: '0151/2345678', icon: 'phone' },
  { label: 'Material', value: '1.4301, V2A', icon: 'sparkles' },
  { label: 'Durchmesser', value: 'DN 50', icon: 'ruler' },
  { label: 'Wandstärke', value: '2,9 mm', icon: 'ruler' },
  { label: 'Länge', value: '3 m', icon: 'ruler' },
  { label: 'Menge', value: '40 Stück', icon: 'hash' },
  { label: 'Liefertermin', value: 'nächste Woche', icon: 'calendar' },
  { label: 'Norm', value: 'fehlt', icon: 'alert', missing: true },
];

const RAW_EMAIL = `fwd: re: rohre!!!

hi brauchen die rohre asap
material 1.4301 (v2a)
60,3x2,9 ca 40 stk laenge 3m
...

firma Bauer & Soehne KG
ruf an 0151/2345678
gruss m.bauer
bauer-soehne@gmx.de`;

const FEATURES = [
  {
    icon: 'sparkles' as const,
    title: 'Automatische Felderkennung',
    text: 'Kunde, Material, Maße, Menge, Liefertermin und Normen werden aus Freitext sauber extrahiert – ganz ohne Vorlage.',
  },
  {
    icon: 'alert' as const,
    title: 'Fehlende Angaben erkennen',
    text: 'OfferParse markiert lückenhafte Anfragen sofort, damit Sie gezielt nachfragen statt nachträglich zu korrigieren.',
    accentMissing: true,
  },
  {
    icon: 'download' as const,
    title: 'CSV- & JSON-Export',
    text: 'Strukturierte Daten mit einem Klick übernehmen – direkt in ERP, Kalkulation oder Tabelle.',
  },
  {
    icon: 'history' as const,
    title: 'Verlauf & Suche',
    text: 'Jede Analyse bleibt erhalten. Frühere Anfragen blitzschnell wiederfinden, prüfen und erneut exportieren.',
  },
  {
    icon: 'zap' as const,
    title: 'Regelbasiert + KI vorbereitet',
    text: 'Schnelle, nachvollziehbare Regelerkennung – mit optionaler KI-Erkennung für besonders knifflige Anfragen.',
  },
  {
    icon: 'ruler' as const,
    title: 'Maße & Normen normalisiert',
    text: 'Aus "60,3x2,9" wird Durchmesser und Wandstärke, aus "V2A" wird 1.4301 – einheitlich und weiterverarbeitbar.',
  },
];

const STEPS = [
  {
    n: 1,
    icon: 'upload' as const,
    title: 'Einfügen',
    text: 'E-Mail, PDF-Text oder Rohtext der Anfrage in OfferParse einfügen – kein Formatieren nötig.',
  },
  {
    n: 2,
    icon: 'edit' as const,
    title: 'Prüfen & bearbeiten',
    text: 'Erkannte Felder ansehen, fehlende Angaben ergänzen und bei Bedarf direkt korrigieren.',
  },
  {
    n: 3,
    icon: 'download' as const,
    title: 'Exportieren',
    text: 'Saubere Daten als CSV oder JSON übernehmen und nahtlos weiterverarbeiten.',
  },
];

function SectionGlow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        className,
      )}
    />
  );
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-ink-950 text-slate-200">
      {/* ───────────────────────── Sticky Top-Nav ───────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-slate-800/70 bg-ink-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="btn-focus rounded-lg" aria-label="OfferParse AI Startseite">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/login" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
              Anmelden
            </Link>
            <Link
              href="/register"
              className={cn(buttonVariants({ variant: 'primary', size: 'sm' }))}
            >
              Demo starten
              <Icons.arrowRight width={15} height={15} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ─────────────────────────────── Hero ─────────────────────────── */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-dotgrid opacity-60" aria-hidden />
          <div
            className="absolute inset-x-0 top-0 -z-10 h-[42rem] bg-[radial-gradient(60rem_40rem_at_50%_-10%,rgba(34,211,238,0.14),transparent_60%),radial-gradient(50rem_40rem_at_85%_10%,rgba(59,130,246,0.12),transparent_55%)]"
            aria-hidden
          />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-ink-950" aria-hidden />

          <div className="mx-auto max-w-6xl px-4 pb-20 pt-20 sm:pt-28">
            <div className="animate-fade-up mx-auto flex max-w-3xl flex-col items-center text-center">
              <Badge tone="brand" className="mb-6">
                <Icons.sparkles width={13} height={13} />
                Angebotsanfragen automatisch strukturieren
              </Badge>

              <h1 className="text-balance text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl">
                Anfragen automatisch in{' '}
                <span className="text-gradient">strukturierte Angebotsdaten</span> verwandeln
              </h1>

              <p className="mt-6 max-w-2xl text-balance text-base leading-relaxed text-slate-400 sm:text-lg">
                Angebotsanfragen, E-Mails, PDF- oder Rohtexte einfügen. OfferParse erkennt Kunde,
                Material, Maße, Menge, Liefertermin, Normen und fehlende Angaben.
              </p>

              <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'w-full sm:w-auto')}
                >
                  Demo starten
                  <Icons.arrowRight width={18} height={18} />
                </Link>
                <Link
                  href="/login"
                  className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'w-full sm:w-auto')}
                >
                  Live ansehen
                </Link>
              </div>

              <ul className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                {TRUST.map((t) => {
                  const Icon = Icons[t.icon];
                  return (
                    <li key={t.label} className="flex items-center gap-2 text-sm text-slate-400">
                      <Icon width={16} height={16} className="text-brand-400" />
                      {t.label}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Hero-Vorschau (Mini Vorher/Nachher Hint) */}
            <div className="animate-fade-up mx-auto mt-16 max-w-4xl [animation-delay:120ms]">
              <div className="card-surface relative overflow-hidden rounded-2xl border-slate-800 p-1.5 shadow-glow-sm">
                <div className="grid gap-1.5 sm:grid-cols-[1fr_auto_1fr]">
                  <div className="rounded-xl bg-ink-900/80 p-4">
                    <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Icons.mail width={14} height={14} />
                      Eingehende Anfrage
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-400">
{`material 1.4301 (v2a)
60,3x2,9 ca 40 stk laenge 3m
firma Bauer & Soehne KG`}
                    </pre>
                  </div>
                  <div className="flex items-center justify-center px-2 py-2 sm:py-0">
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-300">
                      <Icons.arrowRight width={16} height={16} className="rotate-90 sm:rotate-0" />
                    </span>
                  </div>
                  <div className="rounded-xl bg-ink-900/80 p-4">
                    <div className="mb-3 flex items-center gap-2 text-xs font-medium text-brand-300">
                      <Icons.sparkles width={14} height={14} />
                      Strukturierte Daten
                    </div>
                    <dl className="space-y-1.5 text-[12px]">
                      {[
                        ['Material', '1.4301, V2A'],
                        ['Durchmesser', 'DN 50'],
                        ['Menge', '40 Stück'],
                        ['Firma', 'Bauer & Söhne KG'],
                      ].map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between gap-3">
                          <dt className="text-slate-500">{k}</dt>
                          <dd className="font-medium text-slate-200">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────────────────── Problem-Sektion ──────────────────────── */}
        <section className="relative py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge tone="warning" className="mb-4">
                Das Problem
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Jede Anfrage kostet Zeit, bevor sie überhaupt im Angebot landet
              </h2>
              <p className="mt-4 text-slate-400">
                Zwischen Posteingang und fertigem Angebot liegt die mühsame Handarbeit – genau hier
                setzt OfferParse an.
              </p>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {PAINS.map((p) => {
                const Icon = Icons[p.icon];
                return (
                  <div
                    key={p.title}
                    className="card-surface group relative flex flex-col gap-4 rounded-2xl p-6 transition-colors hover:border-slate-700"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
                      <Icon width={20} height={20} />
                    </span>
                    <h3 className="text-lg font-semibold text-white">{p.title}</h3>
                    <p className="text-sm leading-relaxed text-slate-400">{p.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ────────────────────── Vorher / Nachher Beispiel ───────────────── */}
        <section id="beispiel" className="relative scroll-mt-20 py-20 sm:py-24">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink-900/40 via-transparent to-transparent" aria-hidden />
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge tone="brand" className="mb-4">
                <Icons.sparkles width={13} height={13} />
                In Sekunden strukturiert
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Aus chaotischer E-Mail wird eine saubere Datenbasis
              </h2>
              <p className="mt-4 text-slate-400">
                Dieselbe Anfrage – einmal so, wie sie ankommt, und einmal so, wie OfferParse sie
                aufbereitet.
              </p>
            </div>

            <div className="mt-14 grid items-stretch gap-5 lg:grid-cols-[1fr_auto_1fr]">
              {/* Vorher */}
              <div className="card-surface flex flex-col rounded-2xl p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-lg border border-slate-700 bg-ink-900 text-slate-400">
                      <Icons.mail width={17} height={17} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">Vorher</p>
                      <p className="text-xs text-slate-500">Rohe Anfrage</p>
                    </div>
                  </div>
                  <Badge tone="neutral">unstrukturiert</Badge>
                </div>
                <pre className="flex-1 overflow-x-auto whitespace-pre-wrap rounded-xl border border-slate-800 bg-ink-950/80 p-4 font-mono text-[12px] leading-relaxed text-slate-400">
{RAW_EMAIL}
                </pre>
              </div>

              {/* Pfeil */}
              <div className="flex items-center justify-center lg:px-1">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-300 shadow-glow-sm">
                  <Icons.arrowRight width={20} height={20} className="rotate-90 lg:rotate-0" />
                </span>
              </div>

              {/* Nachher */}
              <div className="card-surface flex flex-col rounded-2xl border-brand-500/25 bg-gradient-to-b from-brand-500/[0.05] to-transparent p-6 shadow-glow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-lg border border-brand-500/30 bg-brand-500/10 text-brand-300">
                      <Icons.sparkles width={17} height={17} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">Nachher</p>
                      <p className="text-xs text-slate-500">Strukturierte Daten</p>
                    </div>
                  </div>
                  <Badge tone="success">erkannt</Badge>
                </div>

                <dl className="flex-1 divide-y divide-slate-800/70 overflow-hidden rounded-xl border border-slate-800 bg-ink-950/50">
                  {AFTER_FIELDS.map((f) => {
                    const Icon = Icons[f.icon];
                    return (
                      <div
                        key={f.label}
                        className="flex items-center justify-between gap-3 px-3.5 py-2"
                      >
                        <dt className="flex items-center gap-2 text-xs text-slate-500">
                          <Icon
                            width={14}
                            height={14}
                            className={f.missing ? 'text-red-400' : 'text-slate-600'}
                          />
                          {f.label}
                        </dt>
                        <dd
                          className={cn(
                            'text-right text-[13px] font-medium',
                            f.missing ? 'text-red-300' : 'text-slate-100',
                          )}
                        >
                          {f.missing ? (
                            <span className="inline-flex items-center gap-1.5">
                              <Icons.alert width={13} height={13} />
                              fehlt
                            </span>
                          ) : (
                            f.value
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
                    <span>Erkennungssicherheit</span>
                  </div>
                  <ConfidenceMeter score={71} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─────────────────────────── Funktionen ─────────────────────────── */}
        <section id="funktionen" className="relative scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge tone="info" className="mb-4">
                Funktionen
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Alles, um Anfragen schneller in Angebote zu verwandeln
              </h2>
              <p className="mt-4 text-slate-400">
                Von der ersten Erkennung bis zum Export – OfferParse deckt den ganzen Weg ab.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => {
                const Icon = Icons[f.icon];
                return (
                  <div
                    key={f.title}
                    className="card-surface group relative flex flex-col gap-4 rounded-2xl p-6 transition-all hover:border-brand-500/30 hover:shadow-glow-sm"
                  >
                    <span
                      className={cn(
                        'grid h-11 w-11 place-items-center rounded-xl border transition-colors',
                        f.accentMissing
                          ? 'border-red-500/25 bg-red-500/10 text-red-300'
                          : 'border-brand-500/25 bg-brand-500/10 text-brand-300 group-hover:bg-brand-500/15',
                      )}
                    >
                      <Icon width={20} height={20} />
                    </span>
                    <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                    <p className="text-sm leading-relaxed text-slate-400">{f.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─────────────────────── So funktioniert es ──────────────────────── */}
        <section className="relative py-20 sm:py-24">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-ink-900/40 to-transparent" aria-hidden />
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge tone="brand" className="mb-4">
                So funktioniert es
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                In drei Schritten zur strukturierten Anfrage
              </h2>
              <p className="mt-4 text-slate-400">
                Kein Onboarding, keine Vorlagen – einfach loslegen.
              </p>
            </div>

            <div className="relative mt-14 grid gap-5 md:grid-cols-3">
              {STEPS.map((s) => {
                const Icon = Icons[s.icon];
                return (
                  <div
                    key={s.n}
                    className="card-surface relative flex flex-col gap-4 rounded-2xl p-6"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-accent-500 text-sm font-bold text-ink-950 shadow-glow-sm">
                        {s.n}
                      </span>
                      <span className="text-brand-300">
                        <Icon width={20} height={20} />
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{s.title}</h3>
                    <p className="text-sm leading-relaxed text-slate-400">{s.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ───────────────────────────── Preise ───────────────────────────── */}
        <section id="preise" className="relative scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge tone="info" className="mb-4">
                <Icons.card width={13} height={13} />
                Preise
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Tarife, die mit Ihrem Anfragevolumen mitwachsen
              </h2>
              <p className="mt-4 text-slate-400">
                Kostenlos starten mit 5 Analysen – jederzeit ohne Bindung auf einen Bezahltarif
                wechseln.
              </p>
            </div>

            <div className="mt-14">
              <PricingCards variant="marketing" />
            </div>
          </div>
        </section>

        {/* ─────────────────────── Abschluss-CTA-Band ──────────────────────── */}
        <section className="relative py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <div className="relative overflow-hidden rounded-3xl border border-brand-500/30 bg-gradient-to-br from-brand-500/15 via-ink-850 to-accent-500/10 px-6 py-14 text-center shadow-glow sm:px-12 sm:py-16">
              <div
                className="absolute inset-0 -z-10 bg-[radial-gradient(40rem_20rem_at_50%_-20%,rgba(34,211,238,0.2),transparent_60%)]"
                aria-hidden
              />
              <SectionGlow />
              <h2 className="mx-auto max-w-2xl text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Bereit, Anfragen in Sekunden zu strukturieren?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-slate-300">
                Probieren Sie OfferParse kostenlos aus – ohne Setup, ohne Kreditkarte, direkt im
                Browser.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'w-full sm:w-auto')}
                >
                  Demo starten
                  <Icons.arrowRight width={18} height={18} />
                </Link>
                <Link
                  href="/login"
                  className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'w-full sm:w-auto')}
                >
                  Anmelden
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ───────────────────────────── Footer ───────────────────────────── */}
      <footer className="border-t border-slate-800/70 bg-ink-950">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <Logo />
              <p className="mt-4 text-sm leading-relaxed text-slate-500">
                Verwandelt Angebotsanfragen, E-Mails und Rohtexte automatisch in strukturierte
                Angebotsdaten – für Handwerk, Produktion, Einkauf und Vertrieb.
              </p>
            </div>

            <nav className="flex flex-col gap-3 text-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Navigation
              </span>
              <Link href="/login" className="text-slate-400 transition-colors hover:text-white">
                Anmelden
              </Link>
              <Link href="/register" className="text-slate-400 transition-colors hover:text-white">
                Demo starten
              </Link>
              <Link href="/privacy" className="text-slate-400 transition-colors hover:text-white">
                Datenschutz
              </Link>
            </nav>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800/70 pt-6 sm:flex-row">
            <p className="text-xs text-slate-600">© 2026 OfferParse AI</p>
            <p className="text-xs text-slate-600">Mit Sorgfalt in Deutschland gebaut.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
