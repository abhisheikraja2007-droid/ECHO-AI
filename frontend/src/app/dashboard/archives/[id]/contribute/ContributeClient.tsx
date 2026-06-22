'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { PenTool, Calendar, Loader2 } from 'lucide-react'

export default function ContributeClient({ archiveId, userId }: { archiveId: string, userId: string }) {
  const [memoryText, setMemoryText] = useState('')
  const [associatedDate, setAssociatedDate] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!memoryText.trim()) return
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.from('family_contributions').insert({
      archive_id: archiveId,
      contributor_id: userId,
      memory_text: memoryText,
      associated_date: associatedDate || null,
      status: 'pending'
    })

    setLoading(false)
    if (error) {
      alert("Failed to submit contribution: " + error.message)
    } else {
      alert("Your memory has been submitted to the archive owner for approval!")
      setMemoryText('')
      setAssociatedDate('')
    }
  }

  return (
    <Card className="border-zinc-800 bg-zinc-900 text-zinc-100 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl text-white">
          <PenTool className="w-5 h-5 text-emerald-500" /> Write a Memory
        </CardTitle>
        <CardDescription className="text-zinc-400">
          Be as detailed as you like. Mention specific people, places, and lessons learned. Once approved by the owner, this will be integrated into the Knowledge Graph.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Your Memory</label>
            <Textarea 
              placeholder="I remember when we used to go to the lake house..."
              value={memoryText}
              onChange={e => setMemoryText(e.target.value)}
              className="bg-zinc-950 border-zinc-700 h-40 resize-none text-white focus-visible:ring-emerald-500"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-zinc-500" /> Approximate Date/Year (Optional)
            </label>
            <Input 
              placeholder="e.g., Summer of 1998"
              value={associatedDate}
              onChange={e => setAssociatedDate(e.target.value)}
              className="bg-zinc-950 border-zinc-700 max-w-sm text-white focus-visible:ring-emerald-500"
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading || !memoryText.trim()}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white h-12 text-lg rounded-xl"
          >
            {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
            Submit for Approval
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
