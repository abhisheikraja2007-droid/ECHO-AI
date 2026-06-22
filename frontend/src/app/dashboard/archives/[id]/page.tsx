import { createClient } from '@/lib/supabase/server'
import { requireArchivePermission } from '@/lib/auth/guards'
import ArchiveClient from './ArchiveClient'
import { notFound } from 'next/navigation'

import { getAdminSupabase } from '@/lib/supabase/admin'

export default async function ArchivePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params;
  const archiveId = resolvedParams.id
  
  await requireArchivePermission(archiveId, 'can_view')
  const supabase = await createClient()
  const adminSupabase = getAdminSupabase()

  // Fetch Archive Metadata using admin client
  const { data: archive } = await adminSupabase
    .from('archives')
    .select('*')
    .eq('id', archiveId)
    .single()

  if (!archive) return notFound()

  // Fetch Files
  const { data: files } = await supabase
    .from('file_assets')
    .select('*')
    .eq('archive_id', archiveId)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">{archive.name}</h1>
        <p className="text-zinc-400">Preserving the legacy of {archive.person_preserved}</p>
      </div>

      <ArchiveClient archiveId={archiveId} initialFiles={files || []} />
    </div>
  )
}
