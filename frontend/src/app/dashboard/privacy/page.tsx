import { requireAuth } from '@/lib/auth/guards'
import { createClient } from '@/lib/supabase/server'
import PrivacyClient from './PrivacyClient'
import type { ConsentType } from './actions'

export default async function PrivacyPage() {
  const user = await requireAuth()
  const supabase = await createClient()

  // 1. Fetch current consent states
  const consentTypes: ConsentType[] = ['document_storage', 'voice_transcription', 'ai_summarization', 'archive_sharing', 'future_research']
  const initialConsents: Record<ConsentType, boolean> = {
    document_storage: false,
    voice_transcription: false,
    ai_summarization: false,
    archive_sharing: false,
    future_research: false,
  }

  // Get the most recent consent record for each type
  for (const type of consentTypes) {
    const { data } = await supabase
      .from('consent_records')
      .select('granted')
      .eq('user_id', user.id)
      .eq('type', type)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (data) {
      initialConsents[type] = data.granted
    }
  }

  // 2. Fetch consent history timeline
  const { data: history } = await supabase
    .from('consent_records')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-white mb-8">Privacy Settings</h1>
      <PrivacyClient initialConsents={initialConsents} history={history || []} />
    </div>
  )
}
