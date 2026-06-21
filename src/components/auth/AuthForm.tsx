'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Icons } from '@/components/ui/icons';

type AuthMode = 'login' | 'register';

const DEMO_EMAIL = 'demo@offerparse.ai';
const DEMO_PASSWORD = 'demo1234';

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isLogin = mode === 'login';

  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin
      ? { email, password }
      : { name: name.trim() || undefined, email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          (data && typeof data.error === 'string' && data.error) ||
            'Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.',
        );
        setLoading(false);
        return;
      }

      // Only allow same-origin relative paths to prevent open-redirects
      // (e.g. "//evil.com" or "/\evil.com" must be rejected).
      const next = searchParams.get('next');
      const safeNext =
        next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\')
          ? next
          : '/dashboard';
      router.push(safeNext);
      router.refresh();
    } catch {
      setError('Verbindung fehlgeschlagen. Bitte prüfen Sie Ihre Internetverbindung.');
      setLoading(false);
    }
  }

  function fillDemo() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError(null);
  }

  const switchHref = isLogin ? '/register' : '/login';
  const switchPrompt = isLogin ? 'Noch kein Konto?' : 'Bereits registriert?';
  const switchAction = isLogin ? 'Registrieren' : 'Anmelden';

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {!isLogin && (
        <div className="space-y-1.5">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Max Mustermann"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
          />
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="email">E-Mail-Adresse</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="name@firma.de"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Passwort</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200"
        >
          <Icons.alert width={16} height={16} className="mt-0.5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Icons.spinner width={18} height={18} />
            {isLogin ? 'Anmeldung läuft …' : 'Konto wird erstellt …'}
          </>
        ) : (
          <>
            {isLogin ? 'Anmelden' : 'Konto erstellen'}
            <Icons.arrowRight width={18} height={18} />
          </>
        )}
      </Button>

      {isLogin && (
        <div className="rounded-xl border border-brand-500/20 bg-brand-500/[0.06] p-4">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/15 ring-1 ring-brand-500/25">
              <Icons.sparkles width={15} height={15} className="text-brand-300" />
            </span>
            <p className="text-sm font-medium text-slate-100">Demo-Zugang</p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Testen Sie OfferParse AI sofort – ohne Registrierung.
          </p>
          <dl className="mt-3 space-y-1.5 rounded-lg border border-slate-800/80 bg-ink-900/60 px-3 py-2.5 font-mono text-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">E-Mail</dt>
              <dd className="text-slate-200">{DEMO_EMAIL}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Passwort</dt>
              <dd className="text-slate-200">{DEMO_PASSWORD}</dd>
            </div>
          </dl>
          <Button
            type="button"
            variant="subtle"
            size="sm"
            className="mt-3 w-full"
            onClick={fillDemo}
            disabled={loading}
          >
            <Icons.zap width={15} height={15} />
            Demo-Daten einsetzen
          </Button>
        </div>
      )}

      <p className="pt-1 text-center text-sm text-slate-400">
        {switchPrompt}{' '}
        <Link
          href={switchHref}
          className="font-medium text-brand-300 underline-offset-4 transition-colors hover:text-brand-200 hover:underline"
        >
          {switchAction}
        </Link>
      </p>
    </form>
  );
}
