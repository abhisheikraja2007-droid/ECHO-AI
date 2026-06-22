import { createClient } from '@/lib/supabase/server'
import { requireArchivePermission } from '@/lib/auth/guards'
import WisdomClient from './WisdomClient'

export default async function WisdomPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  await requireArchivePermission(archiveId, 'can_view')
  const supabase = await createClient()

  // Fetch cached summaries
  const { data: summaries } = await supabase
    .from('wisdom_summaries')
    .select('*')
    .eq('archive_id', archiveId)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Wisdom Summaries</h1>
        <p className="text-zinc-400">
          Generate AI-driven insights, timelines, and life lessons dynamically compiled from the approved Knowledge Graph.
        </p>
      </div>

      <WisdomClient archiveId={archiveId} initialSummaries={summaries || []} />
    </div>
  )
}
