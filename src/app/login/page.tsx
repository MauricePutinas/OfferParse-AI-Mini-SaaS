import { Suspense } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { Icons } from '@/components/ui/icons';
import { AuthForm } from '@/components/auth/AuthForm';

const VALUE_PROPS = [
  'Anfragen, E-Mails und PDFs in Sekunden strukturiert',
  'Material, Maße, Mengen und Liefertermine automatisch erkannt',
  'Konfidenz-Score zeigt sofort, was geprüft werden muss',
  'Sauberer Export für Ihr ERP – CSV, JSON & mehr',
];

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel – nur ab lg sichtbar */}
      <aside className="relative hidden overflow-hidden border-r border-slate-800/80 bg-ink-900 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/20 via-ink-900 to-accent-600/20" />
        <div className="absolute inset-0 bg-dotgrid opacity-40" />
        <div
          aria-hidden
          className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl"
        />

        <div className="relative z-10 p-10 xl:p-14">
          <Logo size="lg" />
        </div>

        <div className="relative z-10 max-w-lg p-10 xl:p-14">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white xl:text-4xl">
            Aus jeder Anfrage wird ein{' '}
            <span className="text-gradient">strukturiertes Angebot</span>.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300/90">
            OfferParse AI liest Angebotsanfragen aus E-Mails, Dokumenten und Rohtext und übergibt
            Ihnen alle relevanten Felder – sauber geprüft und sofort weiterverarbeitbar.
          </p>

          <ul className="mt-8 space-y-3.5">
            {VALUE_PROPS.map((prop) => (
              <li key={prop} className="flex items-start gap-3 text-sm text-slate-200">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500/20 ring-1 ring-brand-400/30">
                  <Icons.check width={13} height={13} className="text-brand-300" />
                </span>
                <span>{prop}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 p-10 xl:p-14">
          <figure className="glass max-w-md rounded-2xl p-5">
            <blockquote className="text-sm leading-relaxed text-slate-200">
              „Was früher 15 Minuten Abtippen pro Anfrage war, erledigt OfferParse jetzt in
              Sekunden. Unsere Angebote gehen deutlich schneller raus.“
            </blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-400/30 to-accent-500/30 text-xs font-semibold text-brand-200 ring-1 ring-brand-500/30">
                MK
              </span>
              <span className="text-xs">
                <span className="block font-medium text-slate-100">Markus Krause</span>
                <span className="block text-slate-400">Vertriebsleitung, Stahlbau Krause GmbH</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </aside>

      {/* Formular-Spalte */}
      <section className="relative flex flex-col px-6 py-8 sm:px-10">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg text-slate-400 transition-colors hover:text-slate-200"
          >
            <Logo size="sm" />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md animate-fade-up">
            <div className="mb-7">
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Willkommen zurück
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Melden Sie sich an, um Ihre Anfragen und Auswertungen zu öffnen.
              </p>
            </div>

            <div className="card-surface p-6 sm:p-7">
              <Suspense fallback={null}>
                <AuthForm mode="login" />
              </Suspense>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600">
          © {new Date().getFullYear()} OfferParse AI · Alle Rechte vorbehalten
        </p>
      </section>
    </main>
  );
}
