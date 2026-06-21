'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FIELD_DEFS,
  FIELD_GROUPS,
  computeMissingFields,
  type ParsedFieldKey,
  type ParsedFields,
} from '@/lib/types';
import type { RequestDTO } from '@/lib/serialize';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/ui/icons';
import { ConfidenceMeter } from './ConfidenceMeter';
import { ExportButtons } from './ExportButtons';
import { STATUS_OPTIONS } from './StatusBadge';

export function ResultEditor({
  request,
  onDeleted,
}: {
  request: RequestDTO;
  onDeleted?: () => void;
}) {
  const router = useRouter();
  const [fields, setFields] = useState<ParsedFields>(request.fields);
  const [title, setTitle] = useState(request.title ?? '');
  const [status, setStatus] = useState(request.status);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const missingSet = useMemo(() => new Set(computeMissingFields(fields)), [fields]);
  const missingCount = missingSet.size;

  function setField(key: ParsedFieldKey, value: string) {
    setFields((prev) => ({ ...prev, [key]: value === '' ? null : value }));
    setSavedAt(null);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/requests/${request.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title || null, status, fields }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Speichern fehlgeschlagen.');
      setSavedAt(Date.now());
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Fehler beim Speichern.');
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm('Diese Anfrage wirklich löschen?')) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/requests/${request.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      if (onDeleted) onDeleted();
      else {
        router.push('/history');
        router.refresh();
      }
    } catch {
      setError('Löschen fehlgeschlagen.');
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header / meta */}
      <div className="card-surface p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 space-y-1">
            <label className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Titel der Anfrage
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titel der Anfrage"
              className="text-base font-semibold"
            />
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="neutral">{request.parserMode === 'AI' ? 'KI' : 'Regelbasiert'}</Badge>
            <Badge tone="neutral">{request.source}</Badge>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
              Erkennungsqualität
            </div>
            <ConfidenceMeter score={request.confidenceScore} />
          </div>
          <div>
            <div className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
              Status
            </div>
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {missingCount > 0 && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-200">
            <Icons.alert width={16} height={16} className="mt-0.5 shrink-0" />
            <span>
              <strong>{missingCount}</strong> wichtige Angabe(n) fehlen. Bitte ergänzen oder beim
              Kunden nachfragen.
            </span>
          </div>
        )}
      </div>

      {/* Editable fields grouped */}
      <div className="space-y-4">
        {FIELD_GROUPS.map((group) => {
          const defs = FIELD_DEFS.filter((f) => f.group === group.key);
          return (
            <div key={group.key} className="card-surface p-5">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-400">
                {group.label}
              </h4>
              <div className="grid gap-4 sm:grid-cols-2">
                {defs.map((def) => {
                  const value = fields[def.key] ?? '';
                  const isMissing = missingSet.has(def.key);
                  return (
                    <div key={def.key} className={def.key === 'notes' ? 'sm:col-span-2' : ''}>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="text-xs font-medium text-slate-400">
                          {def.label}
                          {def.important && <span className="ml-1 text-brand-400">*</span>}
                        </label>
                        {isMissing && (
                          <span className="text-[10px] font-semibold uppercase text-red-400">
                            fehlt
                          </span>
                        )}
                      </div>
                      <Input
                        value={value}
                        placeholder={def.placeholder}
                        onChange={(e) => setField(def.key, e.target.value)}
                        className={cn(
                          isMissing && 'border-red-500/50 bg-red-500/5 focus:border-red-500/60',
                        )}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="card-surface sticky bottom-4 z-10 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button onClick={save} disabled={saving}>
            {saving ? <Icons.spinner width={16} height={16} /> : <Icons.check width={16} height={16} />}
            Speichern
          </Button>
          {savedAt && (
            <span className="flex items-center gap-1 text-sm text-emerald-300">
              <Icons.check width={14} height={14} /> Gespeichert
            </span>
          )}
          {error && <span className="text-sm text-red-300">{error}</span>}
        </div>
        <div className="flex items-center gap-2">
          <ExportButtons requestId={request.id} />
          <Button variant="ghost" size="sm" onClick={() => setShowOriginal((v) => !v)}>
            <Icons.file width={15} height={15} />
            {showOriginal ? 'Original ausblenden' : 'Original'}
          </Button>
          <Button variant="danger" size="sm" onClick={remove} disabled={deleting}>
            <Icons.trash width={15} height={15} />
          </Button>
        </div>
      </div>

      {showOriginal && (
        <div className="card-surface p-5">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Originaltext
          </h4>
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-ink-900/80 p-4 font-mono text-xs leading-relaxed text-slate-300">
            {request.originalText}
          </pre>
        </div>
      )}
    </div>
  );
}
