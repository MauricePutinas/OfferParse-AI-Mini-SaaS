'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn, initials } from '@/lib/utils';
import type { UsageDTO } from '@/lib/serialize';
import { Logo } from '@/components/ui/logo';
import { Icons, type IconName } from '@/components/ui/icons';
import { Badge } from '@/components/ui/badge';

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  adminOnly?: boolean;
}

const NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { href: '/parse', label: 'Neue Analyse', icon: 'sparkles' },
  { href: '/history', label: 'Verlauf', icon: 'history' },
  { href: '/billing', label: 'Abo & Tarife', icon: 'card' },
  { href: '/admin', label: 'Admin', icon: 'shield', adminOnly: true },
];

export interface AppUser {
  name: string | null;
  email: string;
  role: string;
  isDemo: boolean;
}

export function AppShell({
  user,
  usage,
  children,
}: {
  user: AppUser;
  usage: UsageDTO;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isAdmin = user.role === 'ADMIN';
  const items = NAV.filter((n) => !n.adminOnly || isAdmin);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = Icons[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
              active
                ? 'bg-brand-500/12 text-brand-300 ring-1 ring-brand-500/20'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200',
            )}
          >
            <Icon width={18} height={18} className={active ? 'text-brand-400' : ''} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const usageCard = (
    <div className="rounded-xl border border-slate-800 bg-ink-900/60 p-3">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{usage.planName}</span>
        {usage.unlimited ? (
          <Badge tone="brand">∞</Badge>
        ) : (
          <span className="font-mono text-xs text-slate-300">
            {usage.used}/{usage.limit}
          </span>
        )}
      </div>
      {!usage.unlimited && (
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-400 to-accent-500"
            style={{
              width: `${Math.min(100, usage.limit ? (usage.used / usage.limit) * 100 : 0)}%`,
            }}
          />
        </div>
      )}
      {usage.isDemo && (
        <Link href="/billing" className="mt-2 block text-[11px] text-brand-400 hover:underline">
          Jetzt upgraden →
        </Link>
      )}
    </div>
  );

  const sidebarInner = (
    <div className="flex h-full flex-col gap-4 p-4">
      <Link href="/dashboard" className="px-2 py-1">
        <Logo />
      </Link>
      {nav}
      <div className="space-y-3">
        {usageCard}
        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-ink-900/60 p-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500/30 to-accent-500/30 text-xs font-semibold text-brand-200">
            {initials(user.name, user.email)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-slate-200">
              {user.name ?? user.email}
            </div>
            <div className="truncate text-[11px] text-slate-500">{user.email}</div>
          </div>
          <button
            onClick={logout}
            title="Abmelden"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-red-300"
          >
            <Icons.logout width={17} height={17} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen border-r border-slate-800/80 bg-ink-900/40 backdrop-blur-xl lg:block">
        {sidebarInner}
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/80 bg-ink-900/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo size="sm" />
        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800"
        >
          {open ? <Icons.x width={20} height={20} /> : <Icons.menu width={20} height={20} />}
        </button>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="absolute left-0 top-0 h-full w-72 border-r border-slate-800 bg-ink-900"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarInner}
          </div>
        </div>
      )}

      <main className="min-w-0">{children}</main>
    </div>
  );
}
