import { Badge, type BadgeTone } from '@/components/ui/badge';

const STATUS_MAP: Record<string, { label: string; tone: BadgeTone }> = {
  NEW: { label: 'Neu', tone: 'info' },
  REVIEWED: { label: 'Geprüft', tone: 'success' },
  QUOTED: { label: 'Angeboten', tone: 'brand' },
};

export const STATUS_OPTIONS = [
  { value: 'NEW', label: 'Neu' },
  { value: 'REVIEWED', label: 'Geprüft' },
  { value: 'QUOTED', label: 'Angeboten' },
];

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] ?? STATUS_MAP.NEW;
  return <Badge tone={s.tone}>{s.label}</Badge>;
}
