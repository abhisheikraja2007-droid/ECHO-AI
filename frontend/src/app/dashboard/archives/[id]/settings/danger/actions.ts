'use server'

import { getAdminSupabase } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

async function checkPermission(archiveId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const adminSupabase = getAdminSupabase()
  const { data: archive } = await adminSupabase.from('archives').select('owner_id').eq('id', archiveId).single()
  
  if (archive?.owner_id !== user.id) {
    throw new Error('Only the owner can modify danger settings')
  }

  return { user, adminSupabase }
}

export async function updateTrustee(archiveId: string, email: string) {
  const { adminSupabase } = await checkPermission(archiveId)
  const { error } = await adminSupabase.from('archives').update({ emergency_trustee_email: email }).eq('id', archiveId)
  if (error) throw new Error(error.message)
}

export async function updateRetention(archiveId: string, months: number) {
  const { adminSupabase } = await checkPermission(archiveId)
  const { error } = await adminSupabase.from('archives').update({ retention_months: months }).eq('id', archiveId)
  if (error) throw new Error(error.message)
}

export async function softDeleteArchive(archiveId: string) {
  const { adminSupabase } = await checkPermission(archiveId)
  const { error } = await adminSupabase.from('archives').update({ deleted_at: new Date().toISOString() }).eq('id', archiveId)
  if (error) throw new Error(error.message)
}

export async function restoreArchive(archiveId: string) {
  const { adminSupabase } = await checkPermission(archiveId)
  const { error } = await adminSupabase.from('archives').update({ deleted_at: null }).eq('id', archiveId)
  if (error) throw new Error(error.message)
}

export async function permanentlyDeleteArchive(archiveId: string) {
  const { adminSupabase } = await checkPermission(archiveId)
  
  // First clear members and consent records
  await adminSupabase.from('archive_members').delete().eq('archive_id', archiveId)
  await adminSupabase.from('file_assets').delete().eq('archive_id', archiveId)
  
  // Then delete archive itself
  const { error } = await adminSupabase.from('archives').delete().eq('id', archiveId)
  if (error) throw new Error(error.message)
}

export async function initiateAccountDeletion() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const adminSupabase = getAdminSupabase()
  
  // Soft-delete the user's archives first.
  const { data: userArchives } = await adminSupabase.from('archives').select('id').eq('owner_id', user.id)
  if (userArchives) {
    for (const arch of userArchives) {
      await adminSupabase.from('archives').update({ deleted_at: new Date().toISOString() }).eq('id', arch.id)
    }
  }
}
