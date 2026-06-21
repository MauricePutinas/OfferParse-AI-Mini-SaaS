import { cn } from '@/lib/utils';

export function confidenceTone(score: number): { label: string; color: string; bar: string } {
  if (score >= 75) return { label: 'Hoch', color: 'text-emerald-300', bar: 'bg-emerald-400' };
  if (score >= 45) return { label: 'Mittel', color: 'text-amber-300', bar: 'bg-amber-400' };
  return { label: 'Niedrig', color: 'text-red-300', bar: 'bg-red-400' };
}

export function ConfidenceMeter({
  score,
  size = 'md',
  className,
}: {
  score: number;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const tone = confidenceTone(score);
  const clamped = Math.max(0, Math.min(100, score));
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className={cn('relative flex-1 overflow-hidden rounded-full bg-slate-800', size === 'sm' ? 'h-1.5' : 'h-2')}>
        <div
          className={cn('h-full rounded-full transition-all duration-500', tone.bar)}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className={cn('shrink-0 font-mono text-xs font-semibold', tone.color)}>
        {clamped}% · {tone.label}
      </span>
    </div>
  );
}
