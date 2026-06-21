'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Icons } from '@/components/ui/icons';

const PLAN_OPTIONS = [
  { value: 'free', label: 'Demo' },
  { value: 'starter', label: 'Starter' },
  { value: 'pro', label: 'Pro' },
  { value: 'business', label: 'Business' },
];

export function AdminActivateForm({
  userId,
  currentPlanKey,
}: {
  userId: string;
  currentPlanKey: string;
}) {
  const router = useRouter();
  const [plan, setPlan] = useState(currentPlanKey);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function activate() {
    setLoading(true);
    setDone(false);
    try {
      const res = await fetch('/api/admin/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, planKey: plan }),
      });
      if (res.ok) {
        setDone(true);
        setTimeout(() => setDone(false), 1800);
        router.refresh();
      }
    } catch {
      // ignore – Netzwerkfehler
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        value={plan}
        onChange={(e) => setPlan(e.target.value)}
        disabled={loading}
        aria-label="Plan auswählen"
        className="h-8 w-[7.5rem] py-0 text-xs"
      >
        {PLAN_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
      <Button
        variant={done ? 'subtle' : 'secondary'}
        size="sm"
        onClick={activate}
        disabled={loading}
      >
        {loading ? (
          <Icons.spinner width={15} height={15} />
        ) : done ? (
          <Icons.check width={15} height={15} />
        ) : (
          <Icons.zap width={15} height={15} />
        )}
        {done ? 'Aktiv' : 'Setzen'}
      </Button>
    </div>
  );
}
