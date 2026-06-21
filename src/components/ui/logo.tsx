import { cn } from '@/lib/utils';
import { Icons } from './icons';

export function Logo({
  className,
  showText = true,
  size = 'md',
}: {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const iconSize = size === 'lg' ? 28 : size === 'sm' ? 18 : 22;
  const textSize = size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-sm' : 'text-base';
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="relative grid place-items-center rounded-lg bg-gradient-to-br from-brand-400/20 to-accent-500/20 p-1.5 ring-1 ring-brand-500/30">
        <Icons.logo width={iconSize} height={iconSize} className="text-brand-300" />
      </span>
      {showText && (
        <span className={cn('font-semibold tracking-tight text-white', textSize)}>
          OfferParse<span className="text-brand-400"> AI</span>
        </span>
      )}
    </span>
  );
}
