'use server'

import { getAdminSupabase } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export async function createArchive(formData: {
  name: string
  person_preserved: string
  relationship_to_owner: string
  birth_year: number | null
  death_year: number | null
  biography_summary: string
  cultural_background: string
  languages_spoken: string[]
  visibility: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Use Admin Supabase to bypass RLS infinite recursion
  const adminSupabase = getAdminSupabase()

  const { data, error: insertError } = await adminSupabase
    .from('archives')
    .insert({
      owner_id: user.id,
      ...formData,
    })
    .select('id')
    .single()

  if (insertError) {
    throw new Error('Failed to create archive: ' + insertError.message)
  }

  // Create a default archive item
  await adminSupabase.from('archive_items').insert({
    archive_id: data.id,
    title: 'Initial Uploads',
    description: 'Default grouping for files uploaded directly to the archive.',
  })

  return data.id
}
