'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';

export function ExportButtons({
  requestId,
  size = 'sm',
}: {
  requestId: string;
  size?: 'sm' | 'md';
}) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  function download(format: 'csv' | 'json') {
    // Trigger a file download from the export API (also writes an ExportLog).
    setBusy(format);
    const a = document.createElement('a');
    a.href = `/api/export/${requestId}?format=${format}`;
    a.download = '';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => setBusy(null), 600);
  }

  async function copyNote() {
    setBusy('note');
    try {
      const res = await fetch(`/api/export/${requestId}?format=note`);
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore – clipboard may be blocked
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size={size} onClick={() => download('csv')} disabled={busy === 'csv'}>
        <Icons.download width={15} height={15} /> CSV
      </Button>
      <Button variant="outline" size={size} onClick={() => download('json')} disabled={busy === 'json'}>
        <Icons.download width={15} height={15} /> JSON
      </Button>
      <Button variant="subtle" size={size} onClick={copyNote} disabled={busy === 'note'}>
        {copied ? <Icons.check width={15} height={15} /> : <Icons.copy width={15} height={15} />}
        {copied ? 'Kopiert!' : 'Als Notiz kopieren'}
      </Button>
    </div>
  );
}
