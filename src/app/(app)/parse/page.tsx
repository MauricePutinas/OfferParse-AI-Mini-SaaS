import { getCurrentUser } from '@/lib/auth';
import { getUsage } from '@/lib/usage';
import { toUsageDTO } from '@/lib/serialize';
import { ParseWorkspace } from '@/components/app/ParseWorkspace';
import { PageContainer, PageHeader } from '@/components/app/PageHeader';

export const dynamic = 'force-dynamic';

export default async function ParsePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const usage = toUsageDTO(await getUsage(user.id));

  return (
    <PageContainer>
      <PageHeader
        title="Neue Analyse"
        description="Fügen Sie eine Anfrage ein – OfferParse erkennt automatisch alle relevanten Angebotsdaten."
      />
      <div className="mt-6">
        <ParseWorkspace initialUsage={usage} />
      </div>
    </PageContainer>
  );
}
