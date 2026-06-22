import { requireArchivePermission } from '@/lib/auth/guards'
import TimelineClient from './TimelineClient'

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:8000'

export default async function TimelinePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  await requireArchivePermission(archiveId, 'can_view')
  
  // Fetch initial timeline data on server
  let initialEvents = []
  try {
    const res = await fetch(`${WORKER_URL}/graph/${archiveId}/timeline`, { cache: 'no-store' })
    if (res.ok) {
      const data = await res.json()
      initialEvents = data.events
    }
  } catch (error) {
    console.error("Failed to fetch timeline data", error)
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Life Timeline</h1>
        <p className="text-zinc-400">
          A chronological journey of major life events, achievements, and core memories.
        </p>
      </div>

      <TimelineClient initialEvents={initialEvents} />
    </div>
  )
}
