'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth/guards'
import { revalidatePath } from 'next/cache'

export type ConsentType = 'document_storage' | 'voice_transcription' | 'ai_summarization' | 'archive_sharing' | 'future_research'

export async function toggleConsent(type: ConsentType, granted: boolean) {
  const user = await requireAuth()
  const supabase = await createClient()

  // 1. Get the current version of this consent to increment it
  const { data: currentConsent } = await supabase
    .from('consent_records')
    .select('version')
    .eq('user_id', user.id)
    .eq('type', type)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  const nextVersion = currentConsent ? currentConsent.version + 1 : 1

  // 2. Insert new consent record
  const { error: consentError } = await supabase
    .from('consent_records')
    .insert({
      user_id: user.id,
      type,
      granted,
      version: nextVersion
    })

  if (consentError) {
    throw new Error('Failed to update consent')
  }

  // 3. Log the audit action
  await supabase
    .from('audit_logs')
    .insert({
      user_id: user.id,
      action: 'consent_approval',
      details: { type, granted, version: nextVersion }
    })

  revalidatePath('/dashboard/privacy')
}
