'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SAMPLE_REQUESTS } from '@/lib/demo/sampleRequests';
import { toRequestDTO, type RequestDTO, type UsageDTO } from '@/lib/serialize';
import { MAX_INPUT_CHARS } from '@/lib/sanitize';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/ui/icons';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ResultEditor } from './ResultEditor';

export function ParseWorkspace({ initialUsage }: { initialUsage: UsageDTO }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('EMAIL');
  const [mode, setMode] = useState<'RULE' | 'AI'>('RULE');
  const [usage, setUsage] = useState<UsageDTO>(initialUsage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const [result, setResult] = useState<RequestDTO | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const overLimit = !usage.unlimited && usage.remaining !== null && usage.remaining <= 0;

  function loadSample(key: string) {
    const s = SAMPLE_REQUESTS.find((x) => x.key === key);
    if (!s) return;
    setText(s.text);
    setTitle(s.title);
    setSource(s.source);
    setResult(null);
    setError(null);
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Datei zu groß (max. 2 MB).');
      return;
    }
    if (file.name.toLowerCase().endsWith('.pdf')) {
      setText(
        `[PDF-Upload: ${file.name}]\n\nHinweis: Die automatische PDF-Textextraktion ist als Platzhalter vorbereitet. Bitte fügen Sie den Text der Anfrage hier ein.`,
      );
      setSource('PDF');
    } else {
      const content = await file.text();
      setText(content);
      setSource('FILE');
    }
    if (fileRef.current) fileRef.current.value = '';
  }

  async function analyze() {
    if (!text.trim()) {
      setError('Bitte fügen Sie einen Text ein.');
      return;
    }
    setLoading(true);
    setError(null);
    setLimitReached(false);
    try {
      const res = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, title: title || undefined, source, mode, save: true }),
      });
      const data = await res.json();
      if (res.status === 403 && data.limitReached) {
        setLimitReached(true);
        if (data.usage) setUsage(data.usage);
        return;
      }
      if (!res.ok) throw new Error(data.error ?? 'Analyse fehlgeschlagen.');
      setResult(toRequestDTO(data.request));
      if (data.usage) setUsage(data.usage);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analyse fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setResult(null);
    setText('');
    setTitle('');
    setError(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Input column */}
      <div className="space-y-4 lg:col-span-2">
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Anfrage einfügen</h2>
            <UsagePill usage={usage} />
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">Quelle</label>
                <Select value={source} onChange={(e) => setSource(e.target.value)}>
                  <option value="EMAIL">E-Mail</option>
                  <option value="TEXT">Text</option>
                  <option value="PDF">PDF</option>
                  <option value="FILE">Datei</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">Parser</label>
                <Select value={mode} onChange={(e) => setMode(e.target.value as 'RULE' | 'AI')}>
                  <option value="RULE">Regelbasiert</option>
                  <option value="AI">KI (vorbereitet)</option>
                </Select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Titel (optional)
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="z. B. Anfrage Edelstahlrohre"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                E-Mail / Rohtext
              </label>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={MAX_INPUT_CHARS}
                placeholder="Fügen Sie hier die Angebotsanfrage ein …"
                className="min-h-[240px] font-mono text-xs"
              />
              <div className="mt-1 text-right text-[10px] text-slate-500">
                {text.length.toLocaleString('de-DE')} / {MAX_INPUT_CHARS.toLocaleString('de-DE')}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button onClick={analyze} disabled={loading || overLimit} className="flex-1">
                {loading ? (
                  <Icons.spinner width={16} height={16} />
                ) : (
                  <Icons.zap width={16} height={16} />
                )}
                Analysieren
              </Button>
              <label
                className={cn(buttonVariants({ variant: 'outline', size: 'md' }), 'cursor-pointer')}
              >
                <Icons.upload width={16} height={16} />
                <input
                  ref={fileRef}
                  type="file"
                  accept=".txt,.pdf,text/plain"
                  className="hidden"
                  onChange={onFile}
                />
              </label>
            </div>

            {mode === 'AI' && (
              <p className="text-[11px] text-slate-500">
                Die KI-Erkennung ist als Schnittstelle vorbereitet. Ohne API-Key wird automatisch der
                regelbasierte Parser verwendet.
              </p>
            )}
            {error && <p className="text-sm text-red-300">{error}</p>}
          </div>
        </div>

        {/* Sample loader */}
        <div className="card-surface p-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Beispiel laden
          </h3>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_REQUESTS.map((s) => (
              <button
                key={s.key}
                onClick={() => loadSample(s.key)}
                className="rounded-lg border border-slate-700 bg-ink-900/60 px-3 py-1.5 text-xs text-slate-300 transition hover:border-brand-500/40 hover:text-brand-300"
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Result column */}
      <div className="lg:col-span-3">
        {limitReached ? (
          <LimitBanner usage={usage} />
        ) : result ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Icons.checkCircle width={18} height={18} className="text-emerald-400" />
                Strukturierte Daten erkannt
              </h2>
              <Button variant="ghost" size="sm" onClick={reset}>
                <Icons.plus width={15} height={15} /> Neue Analyse
              </Button>
            </div>
            <ResultEditor request={result} onDeleted={reset} />
          </div>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}

function UsagePill({ usage }: { usage: UsageDTO }) {
  if (usage.unlimited) {
    return <Badge tone="brand">Unbegrenzt</Badge>;
  }
  const remaining = usage.remaining ?? 0;
  const tone = remaining <= 0 ? 'danger' : remaining <= 2 ? 'warning' : 'neutral';
  return (
    <Badge tone={tone}>
      {usage.used}/{usage.limit} Analysen
    </Badge>
  );
}

function LimitBanner({ usage }: { usage: UsageDTO }) {
  return (
    <div className="card-surface flex h-full flex-col items-center justify-center p-10 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/15 text-amber-300">
        <Icons.zap width={26} height={26} />
      </div>
      <h3 className="text-lg font-semibold text-white">Analyse-Limit erreicht</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        {usage.isDemo
          ? `Sie haben Ihr Demo-Kontingent von ${usage.limit} Analysen aufgebraucht. Wählen Sie einen Tarif, um unbegrenzt weiterzuarbeiten.`
          : 'Ihr monatliches Kontingent ist aufgebraucht. Upgraden Sie Ihren Tarif für mehr Analysen.'}
      </p>
      <Link href="/billing" className={cn(buttonVariants({ variant: 'primary' }), 'mt-5')}>
        Tarife ansehen <Icons.arrowRight width={16} height={16} />
      </Link>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card-surface flex h-full min-h-[400px] flex-col items-center justify-center p-10 text-center">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-brand-500/10 text-brand-300 ring-1 ring-brand-500/20">
        <Icons.sparkles width={30} height={30} />
      </div>
      <h3 className="text-lg font-semibold text-white">Bereit zur Analyse</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        Fügen Sie links eine Anfrage ein oder laden Sie ein Beispiel. OfferParse erkennt automatisch
        Kunde, Material, Maße, Menge, Liefertermin und mehr.
      </p>
    </div>
  );
}
