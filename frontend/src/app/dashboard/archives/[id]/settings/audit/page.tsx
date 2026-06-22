import { requireArchivePermission } from '@/lib/auth/guards'
import AuditClient from './AuditClient'
import { createClient } from '@/lib/supabase/server'

export default async function AuditPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  // Requires manage permissions to view audits
  await requireArchivePermission(archiveId, 'can_manage')
  
  const supabase = await createClient()

  // Fetch recent audit logs
  const { data: audits } = await supabase
    .from('audit_logs')
    .select('*, profiles(email)')
    .eq('archive_id', archiveId)
    .order('created_at', { ascending: false })
    .limit(50)

  // Fetch export requests
  const { data: exports } = await supabase
    .from('export_requests')
    .select('*, profiles(email)')
    .eq('archive_id', archiveId)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Audit & Export</h1>
        <p className="text-zinc-400">
          Monitor access activity and request full data exports of the archive.
        </p>
      </div>

      <AuditClient archiveId={archiveId} initialAudits={audits || []} initialExports={exports || []} />
    </div>
  )
}
