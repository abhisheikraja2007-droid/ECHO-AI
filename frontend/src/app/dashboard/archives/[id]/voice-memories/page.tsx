import { requireArchivePermission } from '@/lib/auth/guards'
import { createClient } from '@/lib/supabase/server'
import VoiceMemoriesClient from './VoiceMemoriesClient'

export default async function VoiceMemoriesPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  await requireArchivePermission(archiveId, 'can_view')
  
  const supabase = await createClient()

  // Fetch audio file assets for this archive
  const { data: audioFiles } = await supabase
    .from('file_assets')
    .select('*')
    .eq('archive_id', archiveId)
    .in('file_type', ['audio/mpeg', 'audio/wav', 'audio/x-m4a', 'audio/mp3'])
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          Voice Memories
        </h1>
        <p className="text-zinc-400">
          Listen to original audio recordings and view their transcribed, timestamped segments.
        </p>
      </div>

      <VoiceMemoriesClient archiveId={archiveId} initialAudioFiles={audioFiles || []} />
    </div>
  )
}
