import { createClient } from '@/lib/supabase/server'
import { requireArchivePermission } from '@/lib/auth/guards'
import ReviewQueueClient from './ReviewQueueClient'
import { notFound } from 'next/navigation'

export default async function ReviewQueuePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  await requireArchivePermission(archiveId, 'can_manage')
  const supabase = await createClient()

  // Fetch pending entities
  const { data: entities } = await supabase
    .from('extracted_entities')
    .select('*')
    .eq('archive_id', archiveId)
    .eq('status', 'pending')
    .order('confidence', { ascending: false })

  // Fetch pending relationships
  const { data: relationships } = await supabase
    .from('extracted_relationships')
    .select('*')
    .eq('archive_id', archiveId)
    .eq('status', 'pending')
    .order('confidence', { ascending: false })

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Knowledge Review Queue</h1>
        <p className="text-zinc-400">
          Review and approve AI-extracted entities and relationships before they are permanently added to the Neo4j Knowledge Graph.
        </p>
      </div>

      <ReviewQueueClient 
        archiveId={archiveId} 
        initialEntities={entities || []} 
        initialRelationships={relationships || []} 
      />
    </div>
  )
}
