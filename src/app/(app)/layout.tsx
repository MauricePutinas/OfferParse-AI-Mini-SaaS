import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getUsage } from '@/lib/usage';
import { toUsageDTO } from '@/lib/serialize';
import { AppShell } from '@/components/app/AppShell';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const usage = toUsageDTO(await getUsage(user.id));

  return (
    <AppShell
      user={{ name: user.name, email: user.email, role: user.role, isDemo: user.isDemo }}
      usage={usage}
    >
      {children}
    </AppShell>
  );
}
