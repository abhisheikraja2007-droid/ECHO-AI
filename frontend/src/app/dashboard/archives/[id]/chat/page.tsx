import { requireArchivePermission } from '@/lib/auth/guards'
import ChatClient from './ChatClient'
import { createClient } from '@/lib/supabase/server'

export default async function ChatPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  // Requires at least Ask AI Questions permission
  await requireArchivePermission(archiveId, 'can_view')
  
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-120px)] flex flex-col p-4 md:p-6">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          Chat with the Archive
        </h1>
        <p className="text-sm text-zinc-400">
          Ask questions safely. All answers are grounded strictly in the preserved documents, audio, and graph knowledge.
        </p>
      </div>

      <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col shadow-2xl">
        <ChatClient archiveId={archiveId} userId={user?.id || ''} />
      </div>
    </div>
  )
}
