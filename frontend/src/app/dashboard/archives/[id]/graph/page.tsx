import { requireArchivePermission } from '@/lib/auth/guards'
import GraphClient from './GraphClient'

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:8000'

export default async function GraphPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  // Requires at least view permission
  await requireArchivePermission(archiveId, 'can_view')
  
  // Fetch initial graph data on server
  let initialData = { nodes: [], links: [] }
  try {
    const res = await fetch(`${WORKER_URL}/graph/${archiveId}`, { cache: 'no-store' })
    if (res.ok) {
      initialData = await res.json()
    }
  } catch (error) {
    console.error("Failed to fetch graph data", error)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] overflow-hidden">
      <div className="p-4 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 z-10 relative">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          Knowledge Graph
        </h1>
        <p className="text-sm text-zinc-400">
          Explore interconnected memories, lessons, and events.
        </p>
      </div>

      <div className="flex-1 relative bg-black">
        <GraphClient initialData={initialData} />
      </div>
    </div>
  )
}
