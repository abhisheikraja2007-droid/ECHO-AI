import { requireArchivePermission } from '@/lib/auth/guards'
import ContributeClient from './ContributeClient'
import { createClient } from '@/lib/supabase/server'

export default async function ContributePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  // Requires contribute permission
  await requireArchivePermission(archiveId, 'can_upload')
  
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Contribute a Memory</h1>
        <p className="text-zinc-400">
          Share your stories, lessons, and experiences to enrich this digital legacy.
        </p>
      </div>

      <ContributeClient archiveId={archiveId} userId={user?.id || ''} />
    </div>
  )
}
