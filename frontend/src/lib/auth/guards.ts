import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getAdminSupabase } from '@/lib/supabase/admin'

export type Permission = 'can_view' | 'can_ask_ai' | 'can_upload' | 'can_manage'

/**
 * Checks if the current user has a specific permission for a given archive.
 * If they are the owner, they inherently have all permissions.
 */
export async function requireArchivePermission(archiveId: string, requiredPermission: Permission) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Use Admin Supabase to bypass RLS recursion since we manually enforce auth logic below
  const adminSupabase = getAdminSupabase()

  // 1. Check if user is the owner
  const { data: archive, error: archiveError } = await adminSupabase
    .from('archives')
    .select('owner_id')
    .eq('id', archiveId)
    .single()

  if (archiveError || !archive) {
    redirect('/dashboard?error=Archive not found')
  }

  if (archive.owner_id === user.id) {
    return user
  }

  // 2. Check if user is a member with the required permission
  const { data: member, error: memberError } = await adminSupabase
    .from('archive_members')
    .select(requiredPermission)
    .eq('archive_id', archiveId)
    .eq('user_id', user.id)
    .single()

  if (memberError || !member || !(member as any)[requiredPermission]) {
    redirect('/dashboard?error=Unauthorized access to archive')
  }

  return user
}

/**
 * Ensures the user is authenticated, redirecting to login if not.
 */
export async function requireAuth() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return user
}
