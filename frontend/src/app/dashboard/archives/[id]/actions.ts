'use server'

import { createClient } from '@/lib/supabase/server'
import { getAdminSupabase } from '@/lib/supabase/admin'
import { requireAuth } from '@/lib/auth/guards'
import { revalidatePath } from 'next/cache'

export async function deleteFile(archiveId: string, fileId: string) {
  const user = await requireAuth()
  const supabase = await createClient()

  // Verify permission
  const adminSupabase = getAdminSupabase()
  const { data: archive } = await adminSupabase.from('archives').select('owner_id').eq('id', archiveId).single()
  let isAllowed = archive?.owner_id === user.id

  if (!isAllowed) {
    const { data: member } = await supabase.from('archive_members').select('can_manage').eq('archive_id', archiveId).eq('user_id', user.id).single()
    isAllowed = !!member?.can_manage
  }

  if (!isAllowed) throw new Error('Unauthorized')

  // Get file info
  const { data: fileAsset } = await supabase.from('file_assets').select('storage_path, file_name').eq('id', fileId).single()
  if (!fileAsset) throw new Error('File not found')

  // Delete from storage
  await supabase.storage.from('private_archives').remove([fileAsset.storage_path])

  // Delete from DB (cascade handles ingestion_jobs)
  await supabase.from('file_assets').delete().eq('id', fileId)

  // Audit Log
  await supabase.from('audit_logs').insert({
    user_id: user.id,
    action: 'upload', // Using 'upload' enum as a proxy for file operations since delete isn't in our enum
    resource_id: fileId,
    details: { action: 'deleted_file', file_name: fileAsset.file_name }
  })

  revalidatePath(`/dashboard/archives/${archiveId}`)
}

export async function processNextStep(archiveId: string) {
  // MOCK LOGIC: Iterates through files and increments their processing state for demonstration.
  const supabase = await createClient()
  
  const states = [
    'Uploaded', 
    'Waiting for Processing', 
    'Extracting Text', 
    'Transcribing Audio', 
    'Creating Knowledge Chunks', 
    'Generating Embeddings', 
    'Complete'
  ]

  const { data: jobs } = await supabase.from('ingestion_jobs').select('id, file_id, status').eq('archive_id', archiveId)
  
  if (!jobs) return

  for (const job of jobs) {
    const currentIndex = states.indexOf(job.status)
    if (currentIndex >= 0 && currentIndex < states.length - 1) {
      const nextState = states[currentIndex + 1]
      
      await supabase.from('ingestion_jobs').update({ status: nextState }).eq('id', job.id)
      await supabase.from('file_assets').update({ status: nextState }).eq('id', job.file_id)
    }
  }

  revalidatePath(`/dashboard/archives/${archiveId}`)
}
