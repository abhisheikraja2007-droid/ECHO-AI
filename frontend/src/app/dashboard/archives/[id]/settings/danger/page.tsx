import { requireArchivePermission } from '@/lib/auth/guards'
import DangerClient from './DangerClient'
import { getAdminSupabase } from '@/lib/supabase/admin'

export default async function DangerZonePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  // Only the owner should access the danger zone
  await requireArchivePermission(archiveId, 'can_manage')

  const adminSupabase = getAdminSupabase()
  const { data: initialData } = await adminSupabase
    .from('archives')
    .select('emergency_trustee_email, retention_months, deleted_at')
    .eq('id', archiveId)
    .single()

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-red-400 mb-2">Danger Zone</h1>
        <p className="text-zinc-400">
          Irreversible operations. Proceed with extreme care.
        </p>
      </div>

      <DangerClient archiveId={archiveId} initialData={initialData} />
    </div>
  )
}
