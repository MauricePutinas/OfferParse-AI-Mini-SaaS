import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { buttonVariants } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';

export const metadata = {
  title: 'Datenschutz & Hinweise – OfferParse AI',
  description:
    'Informationen zur Datenverarbeitung in OfferParse AI: gespeicherte Daten, Sicherheit, Zahlungsabwicklung und Ihre Rechte.',
};

export default function PrivacyPage() {
  const year = new Date().getFullYear();

  return (
    <main className="min-h-screen bg-ink-950 bg-dotgrid text-slate-200">
      <div className="mx-auto max-w-3xl px-4 py-12">
        {/* Mini-Nav */}
        <nav className="flex items-center justify-between gap-4">
          <Link href="/" className="btn-focus rounded-lg" aria-label="Zur Startseite">
            <Logo size="md" />
          </Link>
          <Link href="/" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            <Icons.arrowRight width={14} height={14} className="rotate-180" />
            Zurück
          </Link>
        </nav>

        {/* Headline */}
        <header className="mt-10 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-ink-900/60 px-3 py-1 text-xs font-medium text-brand-300">
            <Icons.shield width={13} height={13} />
            Datenschutz
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Datenschutz <span className="text-gradient">&amp; Hinweise</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
            Transparente Informationen darüber, welche Daten OfferParse AI verarbeitet, wie sie
            gespeichert werden und welche Rechte Ihnen zustehen.
          </p>
        </header>

        <div className="mt-12 space-y-12">
          {/* 1) Verantwortlicher */}
          <section className="animate-fade-up">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/10 text-xs font-semibold text-brand-300 ring-1 ring-brand-500/20">
                1
              </span>
              Verantwortlicher
            </h2>
            <div className="card-surface mt-4 rounded-xl p-5 text-sm leading-relaxed text-slate-300">
              <p>
                Verantwortlich für die Datenverarbeitung im Sinne der Datenschutz-Grundverordnung
                (DSGVO) ist:
              </p>
              <p className="mt-3 text-slate-400">
                Ihr Unternehmen, Musterstraße 1, 12345 Musterstadt – bitte anpassen.
              </p>
            </div>
          </section>

          {/* 2) Welche Daten verarbeitet werden */}
          <section className="animate-fade-up">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/10 text-xs font-semibold text-brand-300 ring-1 ring-brand-500/20">
                2
              </span>
              Welche Daten verarbeitet werden
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              <p>
                Bei der Nutzung von OfferParse AI werden die von Ihnen eingefügten Anfragetexte
                sowie die daraus automatisch extrahierten Felder (z.&nbsp;B. Firmenname, Kontakt,
                Material, Maße, Menge oder Liefertermin) verarbeitet.
              </p>
              <p>
                Diese Daten werden in einer lokalen Datenbank (SQLite) gespeichert, um Ihnen den
                Verlauf Ihrer Analysen sowie den Export der Ergebnisse zu ermöglichen. Zusätzlich
                werden grundlegende Kontodaten (Name, E-Mail-Adresse) für die Anmeldung verwaltet.
              </p>
            </div>
          </section>

          {/* 3) Wichtiger Hinweis – sensible Daten */}
          <section className="animate-fade-up">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-500/10 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/20">
                3
              </span>
              Wichtiger Hinweis – sensible Daten
            </h2>
            <div className="mt-4 flex gap-4 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-5 shadow-glow-sm">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30">
                <Icons.alert width={18} height={18} />
              </span>
              <div className="text-sm leading-relaxed text-amber-100/90">
                <p className="font-semibold text-amber-200">
                  Bitte geben Sie keine besonders sensiblen personenbezogenen Daten ein.
                </p>
                <p className="mt-2 text-amber-100/80">
                  Verzichten Sie auf Angaben, die nicht für die Angebotsbearbeitung erforderlich
                  sind (etwa Gesundheits-, Religions- oder vergleichbare schützenswerte Daten). Es
                  werden keine sensiblen Daten ohne ausdrücklichen Hinweis gespeichert.
                </p>
              </div>
            </div>
          </section>

          {/* 4) Speicherung & Sicherheit */}
          <section className="animate-fade-up">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/10 text-xs font-semibold text-brand-300 ring-1 ring-brand-500/20">
                4
              </span>
              Speicherung &amp; Sicherheit
            </h2>
            <div className="card-surface mt-4 rounded-xl p-5">
              <ul className="space-y-3 text-sm leading-relaxed text-slate-300">
                <li className="flex gap-3">
                  <Icons.checkCircle
                    width={18}
                    height={18}
                    className="mt-0.5 shrink-0 text-brand-400"
                  />
                  <span>
                    Die Daten werden lokal gespeichert und nicht an Dritte weitergegeben – mit
                    Ausnahme der ausdrücklich genannten Dienstleister.
                  </span>
                </li>
                <li className="flex gap-3">
                  <Icons.checkCircle
                    width={18}
                    height={18}
                    className="mt-0.5 shrink-0 text-brand-400"
                  />
                  <span>
                    Die Größe der Eingaben ist begrenzt, um einen sicheren und zuverlässigen Betrieb
                    zu gewährleisten.
                  </span>
                </li>
                <li className="flex gap-3">
                  <Icons.checkCircle
                    width={18}
                    height={18}
                    className="mt-0.5 shrink-0 text-brand-400"
                  />
                  <span>
                    Eingaben werden vor der Verarbeitung bereinigt, um unerwünschte oder
                    schädliche Inhalte zu entfernen.
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* 5) Zahlungsabwicklung */}
          <section className="animate-fade-up">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/10 text-xs font-semibold text-brand-300 ring-1 ring-brand-500/20">
                5
              </span>
              Zahlungsabwicklung
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              <p>
                In der Vollversion werden Abonnements über den Zahlungsdienstleister Lemon Squeezy
                abgewickelt. Dabei gelten ergänzend die Datenschutzbestimmungen von Lemon Squeezy,
                die Zahlungs- und Abrechnungsdaten in eigener Verantwortung verarbeiten.
              </p>
              <p>
                Im Demo-Modus findet keine echte Zahlung statt; es werden keine Zahlungsdaten
                erhoben oder an einen externen Dienstleister übermittelt.
              </p>
            </div>
          </section>

          {/* 6) Ihre Rechte */}
          <section className="animate-fade-up">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/10 text-xs font-semibold text-brand-300 ring-1 ring-brand-500/20">
                6
              </span>
              Ihre Rechte
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              <p>
                Ihnen stehen nach der DSGVO insbesondere die Rechte auf Auskunft, Berichtigung und
                Löschung Ihrer personenbezogenen Daten zu.
              </p>
              <p>
                Einzelne Analysen können Sie jederzeit selbst in Ihrem Verlauf löschen. Für darüber
                hinausgehende Anliegen wenden Sie sich bitte über die unten genannten Kontaktdaten
                an uns.
              </p>
            </div>
          </section>

          {/* 7) Kontakt */}
          <section className="animate-fade-up">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/10 text-xs font-semibold text-brand-300 ring-1 ring-brand-500/20">
                7
              </span>
              Kontakt
            </h2>
            <div className="card-surface mt-4 flex items-center gap-4 rounded-xl p-5 text-sm leading-relaxed text-slate-300">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-500/10 text-brand-300 ring-1 ring-brand-500/20">
                <Icons.mail width={18} height={18} />
              </span>
              <div>
                <p>Bei Fragen zum Datenschutz erreichen Sie uns unter:</p>
                <a
                  href="mailto:datenschutz@ihr-unternehmen.de"
                  className="btn-focus mt-1 inline-block rounded font-medium text-brand-300 hover:text-brand-200"
                >
                  datenschutz@ihr-unternehmen.de
                </a>
                <p className="mt-1 text-xs text-slate-500">Platzhalter – bitte anpassen.</p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-16 border-t border-slate-800 pt-6">
          <p className="text-center text-xs text-slate-500">
            © {year} OfferParse AI – Alle Rechte vorbehalten.
          </p>
        </footer>
      </div>
    </main>
  );
}
