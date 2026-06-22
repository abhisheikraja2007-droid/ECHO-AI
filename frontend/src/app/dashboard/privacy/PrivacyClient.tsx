'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { toggleConsent, type ConsentType } from './actions'

type ConsentMap = Record<ConsentType, boolean>

export default function PrivacyClient({ initialConsents, history }: { initialConsents: ConsentMap, history: any[] }) {
  const [consents, setConsents] = useState<ConsentMap>(initialConsents)
  const [isPending, startTransition] = useTransition()

  const handleToggle = (type: ConsentType, checked: boolean) => {
    // Optimistic update
    setConsents(prev => ({ ...prev, [type]: checked }))
    
    startTransition(async () => {
      try {
        await toggleConsent(type, checked)
      } catch (e) {
        // Revert on error
        setConsents(prev => ({ ...prev, [type]: !checked }))
      }
    })
  }

  const consentConfig: { type: ConsentType, label: string, description: string }[] = [
    { type: 'document_storage', label: 'Document Storage', description: 'Allow secure storage of your documents and text files.' },
    { type: 'voice_transcription', label: 'Voice Transcription', description: 'Allow AI to transcribe your voice notes to text.' },
    { type: 'ai_summarization', label: 'AI Summarization', description: 'Allow AI models to read and summarize your content.' },
    { type: 'archive_sharing', label: 'Archive Sharing', description: 'Allow inviting family members or researchers to view parts of your archive.' },
    { type: 'future_research', label: 'Future Research', description: 'Allow anonymized use of your legacy data for historical research.' },
  ]

  return (
    <div className="space-y-8">
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle>Data Privacy & Consent</CardTitle>
          <CardDescription className="text-zinc-400">
            You maintain full control over how your digital legacy is stored, processed, and shared.
            Changes are securely logged in our audit trail.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {consentConfig.map(({ type, label, description }) => (
            <div key={type} className="flex items-center justify-between space-x-2">
              <div className="flex flex-col space-y-1">
                <Label htmlFor={type} className="text-base text-zinc-200">{label}</Label>
                <span className="text-sm text-zinc-500">{description}</span>
              </div>
              <Switch
                id={type}
                checked={consents[type]}
                onCheckedChange={(c) => handleToggle(type, c)}
                disabled={isPending}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle>Consent History Timeline</CardTitle>
          <CardDescription className="text-zinc-400">
            An immutable ledger of your consent changes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-sm text-zinc-500">No consent history found.</p>
          ) : (
            <div className="space-y-4">
              {history.map((record, index) => (
                <div key={record.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-zinc-800 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-zinc-300">
                      {record.type.replace('_', ' ')}
                    </p>
                    <p className="text-xs text-zinc-500">
                      Version {record.version} • {new Date(record.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className={`text-sm font-medium ${record.granted ? 'text-emerald-500' : 'text-red-500'}`}>
                    {record.granted ? 'Granted' : 'Revoked'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
