'use server'

import { requireArchivePermission } from '@/lib/auth/guards'
import { revalidatePath } from 'next/cache'

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:8000'

export async function generateSummary(archiveId: string, summaryType: string) {
  await requireArchivePermission(archiveId, 'can_view')
  
  const res = await fetch(`${WORKER_URL}/wisdom/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ archive_id: archiveId, summary_type: summaryType })
  })

  if (!res.ok) {
    throw new Error('Failed to generate summary. Ensure FastAPI and Neo4j are running.')
  }

  const data = await res.json()
  revalidatePath(`/dashboard/archives/${archiveId}/wisdom`)
  return data
}
