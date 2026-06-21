import { Suspense } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { Icons } from '@/components/ui/icons';
import { AuthForm } from '@/components/auth/AuthForm';

const VALUE_PROPS = [
  'In 30 Sekunden startklar – keine Kreditkarte nötig',
  'Erste Anfragen direkt im kostenlosen Plan auswerten',
  'KI- und regelbasierte Erkennung für Material, Maße & Mengen',
  'Strukturierte Daten exportieren und im Team weiterverarbeiten',
];

export default function RegisterPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel – nur ab lg sichtbar */}
      <aside className="relative hidden overflow-hidden border-r border-slate-800/80 bg-ink-900 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-600/20 via-ink-900 to-brand-500/20" />
        <div className="absolute inset-0 bg-dotgrid opacity-40" />
        <div
          aria-hidden
          className="absolute -right-24 top-1/4 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -left-16 bottom-10 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl"
        />

        <div className="relative z-10 p-10 xl:p-14">
          <Logo size="lg" />
        </div>

        <div className="relative z-10 max-w-lg p-10 xl:p-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/25 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-200">
            <Icons.sparkles width={13} height={13} />
            Kostenlos starten
          </span>
          <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-white xl:text-4xl">
            Schluss mit dem manuellen{' '}
            <span className="text-gradient">Abtippen von Anfragen</span>.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300/90">
            Erstellen Sie Ihr Konto und verwandeln Sie Angebotsanfragen sofort in saubere,
            strukturierte Daten – ohne Einrichtungsaufwand.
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
          <div className="glass flex max-w-md items-center gap-4 rounded-2xl p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-400/25 to-accent-500/25 ring-1 ring-brand-500/30">
              <Icons.shield width={20} height={20} className="text-brand-200" />
            </span>
            <p className="text-xs leading-relaxed text-slate-300">
              Ihre Daten bleiben in Ihrem Konto. DSGVO-konforme Verarbeitung, Server in der EU und
              jederzeit löschbar.
            </p>
          </div>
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
              <h2 className="text-2xl font-semibold tracking-tight text-white">Konto erstellen</h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Kostenlos registrieren und Ihre erste Anfrage in Minuten auswerten.
              </p>
            </div>

            <div className="card-surface p-6 sm:p-7">
              <Suspense fallback={null}>
                <AuthForm mode="register" />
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
