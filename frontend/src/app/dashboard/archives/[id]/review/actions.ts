'use server'

import { createClient } from '@/lib/supabase/server'
import { requireArchivePermission } from '@/lib/auth/guards'
import { revalidatePath } from 'next/cache'

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:8000'

export async function approveItem(archiveId: string, itemId: string, itemType: 'entity' | 'relationship') {
  await requireArchivePermission(archiveId, 'can_manage')
  
  // Call FastAPI backend to process Neo4j sync safely
  const res = await fetch(`${WORKER_URL}/review/approve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item_id: itemId, item_type: itemType })
  })

  if (!res.ok) {
    throw new Error('Failed to approve item')
  }

  revalidatePath(`/dashboard/archives/${archiveId}/review`)
}

export async function rejectItem(archiveId: string, itemId: string, itemType: 'entity' | 'relationship') {
  await requireArchivePermission(archiveId, 'can_manage')
  
  const res = await fetch(`${WORKER_URL}/review/reject`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item_id: itemId, item_type: itemType })
  })

  if (!res.ok) {
    throw new Error('Failed to reject item')
  }

  revalidatePath(`/dashboard/archives/${archiveId}/review`)
}
