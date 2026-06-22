import { requireArchivePermission } from '@/lib/auth/guards'
import StorytellingClient from './StorytellingClient'

export default async function StorytellingPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  await requireArchivePermission(archiveId, 'can_view')

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          Storytelling Narrator
        </h1>
        <p className="text-zinc-400">
          Listen to beautiful narratives woven from verified archive materials.
        </p>
      </div>

      <StorytellingClient archiveId={archiveId} />
    </div>
  )
}
