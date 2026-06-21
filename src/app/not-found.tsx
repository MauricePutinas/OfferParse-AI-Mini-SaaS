import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { buttonVariants } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Logo size="lg" />
      <div className="mt-8 text-6xl font-bold text-gradient">404</div>
      <h1 className="mt-2 text-xl font-semibold text-white">Seite nicht gefunden</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        Die angeforderte Seite existiert nicht oder wurde verschoben.
      </p>
      <Link href="/" className={cn(buttonVariants({ variant: 'primary' }), 'mt-6')}>
        <Icons.arrowRight width={16} height={16} className="rotate-180" />
        Zur Startseite
      </Link>
    </div>
  );
}
