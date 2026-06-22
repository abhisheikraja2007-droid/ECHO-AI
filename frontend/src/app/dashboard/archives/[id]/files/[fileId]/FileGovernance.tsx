'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Shield, Eye, AlertCircle, RefreshCw } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface FileGovernanceProps {
  archiveId: string
  file: {
    id: string
    file_name: string
    classification_level: string
    sensitive_flags: string[]
    deleted_at: string | null
  }
}

const CLASSIFICATION_LEVELS = ['Public', 'Family Private', 'Restricted', 'Research Approved']
const SENSITIVE_FLAGS = [
  'Medical',
  'Financial',
  'Personal Identity',
  'Private Family Conflict',
  'Cultural or Religious Content'
]

export default function FileGovernance({ archiveId, file }: FileGovernanceProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [classification, setClassification] = useState(file.classification_level || 'Family Private')
  const [flags, setFlags] = useState<string[]>(file.sensitive_flags || [])
  const [deletedAt, setDeletedAt] = useState<string | null>(file.deleted_at)

  const handleSaveGovernance = async () => {
    setLoading(true)
    const { error } = await supabase
      .from('file_assets')
      .update({
        classification_level: classification,
        sensitive_flags: flags
      })
      .eq('id', file.id)

    setLoading(false)
    if (error) {
      alert("Failed to update file governance: " + error.message)
    } else {
      alert("Governance settings updated successfully.")
      router.refresh()
    }
  }

  const toggleFlag = (flag: string) => {
    if (flags.includes(flag)) {
      setFlags(flags.filter(f => f !== flag))
    } else {
      setFlags([...flags, flag])
    }
  }

  const handleSoftDelete = async () => {
    setLoading(true)
    const newDeleteState = deletedAt ? null : new Date().toISOString()
    const { error } = await supabase
      .from('file_assets')
      .update({ deleted_at: newDeleteState })
      .eq('id', file.id)

    setLoading(false)
    if (error) {
      alert("Failed to update delete state: " + error.message)
    } else {
      setDeletedAt(newDeleteState)
      alert(newDeleteState ? "File soft-deleted." : "File restored.")
      router.refresh()
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
      
      {/* Privacy Classification card */}
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-wider text-zinc-400">
            <Shield className="w-4 h-4 text-emerald-500" /> Data Classification
          </CardTitle>
          <CardDescription className="text-zinc-500">
            Define who has permission to view this file asset.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {CLASSIFICATION_LEVELS.map(level => (
              <label 
                key={level} 
                className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                  classification === level 
                    ? 'border-emerald-500/50 bg-emerald-950/20 text-white' 
                    : 'border-zinc-800 bg-zinc-950/50 hover:bg-zinc-800/50 text-zinc-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input 
                    type="radio" 
                    name="classification" 
                    value={level} 
                    checked={classification === level}
                    onChange={() => setClassification(level)}
                    className="accent-emerald-500"
                  />
                  <span className="text-sm font-medium">{level}</span>
                </div>
                {level === 'Family Private' && <Badge className="bg-zinc-800 text-zinc-400">Default</Badge>}
              </label>
            ))}
          </div>

          <Button 
            onClick={handleSaveGovernance} 
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : 'Save Classification'}
          </Button>
        </CardContent>
      </Card>

      {/* Sensitive Content Flags card */}
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-wider text-zinc-400">
            <AlertCircle className="w-4 h-4 text-yellow-500" /> Sensitive Content Flags
          </CardTitle>
          <CardDescription className="text-zinc-500">
            Mark sensitive subjects to prevent AI summarization and limit download visibility.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            {SENSITIVE_FLAGS.map(flag => {
              const isChecked = flags.includes(flag)
              return (
                <label 
                  key={flag}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    isChecked
                      ? 'border-yellow-500/50 bg-yellow-950/20 text-white'
                      : 'border-zinc-800 bg-zinc-950/50 hover:bg-zinc-800/50 text-zinc-400'
                  }`}
                >
                  <input 
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleFlag(flag)}
                    className="accent-yellow-500"
                  />
                  <span className="text-sm font-medium">{flag}</span>
                </label>
              )
            })}
          </div>

          <div className="pt-2 border-t border-zinc-800 flex gap-2">
            <Button 
              onClick={handleSaveGovernance} 
              disabled={loading}
              className="flex-1 bg-zinc-950 hover:bg-zinc-800 text-zinc-300 border border-zinc-700"
            >
              Update Flags
            </Button>
            <Button 
              onClick={handleSoftDelete}
              disabled={loading}
              variant={deletedAt ? 'default' : 'destructive'}
              className="flex-1"
            >
              {deletedAt ? 'Restore File' : 'Soft Delete File'}
            </Button>
          </div>
        </CardContent>
      </Card>

    </div>
  )
}
