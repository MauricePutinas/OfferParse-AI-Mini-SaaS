import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { toRequestDTO } from '@/lib/serialize';
import { ResultEditor } from '@/components/app/ResultEditor';
import { PageContainer } from '@/components/app/PageHeader';
import { Icons } from '@/components/ui/icons';

export const dynamic = 'force-dynamic';

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return null;

  const request = await prisma.parsedRequest.findUnique({ where: { id } });
  if (!request || (request.userId !== user.id && user.role !== 'ADMIN')) {
    notFound();
  }

  const dto = toRequestDTO(request);

  return (
    <PageContainer>
      <Link
        href="/history"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-brand-300"
      >
        <Icons.chevronRight width={15} height={15} className="rotate-180" />
        Zurück zum Verlauf
      </Link>
      <div className="mb-5">
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          {dto.title ?? 'Anfrage'}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Bearbeiten Sie die erkannten Daten und speichern oder exportieren Sie das Ergebnis.
        </p>
      </div>
      <ResultEditor request={dto} />
    </PageContainer>
  );
}
