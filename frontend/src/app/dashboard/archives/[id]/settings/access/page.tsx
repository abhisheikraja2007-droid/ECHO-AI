import { requireArchivePermission } from '@/lib/auth/guards'
import AccessClient from './AccessClient'
import { createClient } from '@/lib/supabase/server'

export default async function AccessSettingsPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  // Requires manage permissions
  await requireArchivePermission(archiveId, 'can_manage')
  
  const supabase = await createClient()

  // Fetch current members
  const { data: members } = await supabase
    .from('archive_members')
    .select(`
      *,
      profiles(email, full_name)
    `)
    .eq('archive_id', archiveId)

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Access & Sharing</h1>
        <p className="text-zinc-400">
          Manage who can view, contribute to, or research this digital legacy.
        </p>
      </div>

      <AccessClient archiveId={archiveId} initialMembers={members || []} />
    </div>
  )
}
