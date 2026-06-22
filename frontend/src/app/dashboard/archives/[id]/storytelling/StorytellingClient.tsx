'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2, Headphones, Download, AlertTriangle, PlayCircle } from 'lucide-react'

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:8000'

export default function StorytellingClient({ archiveId }: { archiveId: string }) {
  const [topic, setTopic] = useState('Childhood Memories')
  const [hasConsented, setHasConsented] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [script, setScript] = useState<string | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [loadingAudio, setLoadingAudio] = useState(false)

  const handleGenerateScript = async () => {
    if (!hasConsented) return
    setLoading(true)
    setScript(null)
    setAudioUrl(null)
    
    try {
      const res = await fetch(`${WORKER_URL}/story/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archive_id: archiveId, topic })
      })
      if (!res.ok) throw new Error('Failed to generate story')
      const data = await res.json()
      setScript(data.script)
    } catch (e: any) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateAudio = async () => {
    if (!script) return
    setLoadingAudio(true)
    
    try {
      const res = await fetch(`${WORKER_URL}/story/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: script })
      })
      if (!res.ok) throw new Error('Failed to generate audio')
      
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      setAudioUrl(url)
    } catch (e: any) {
      alert(e.message)
    } finally {
      setLoadingAudio(false)
    }
  }

  const handleDownloadScript = () => {
    if (!script) return
    const element = document.createElement("a")
    const file = new Blob([script], {type: 'text/plain'})
    element.href = URL.createObjectURL(file)
    element.download = `${topic.replace(/\s+/g, '_')}_script.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="space-y-6">
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Headphones className="w-5 h-5 text-emerald-500" /> Choose a Narrative
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm text-zinc-400">Select a Topic</label>
            <Select value={topic} onValueChange={(val) => setTopic(val || 'Childhood Memories')}>
              <SelectTrigger className="border-zinc-700 bg-zinc-950 max-w-sm">
                <SelectValue placeholder="Select topic" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
                <SelectItem value="Childhood Memories">Childhood Memories</SelectItem>
                <SelectItem value="Career & Professional Journey">Career & Professional Journey</SelectItem>
                <SelectItem value="Important Life Lessons">Important Life Lessons</SelectItem>
                <SelectItem value="Family Traditions">Family Traditions</SelectItem>
                <SelectItem value="Major Achievements">Major Achievements</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 space-y-4">
            <h3 className="font-semibold text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Ethical Consent Required
            </h3>
            <p className="text-sm text-zinc-400">
              Project Echo forbids voice cloning to preserve authentic legacy. The audio generated here uses a generic AI narrator voice and is explicitly labeled as an AI interpretation. It must not be presented as the original person.
            </p>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="consent" 
                checked={hasConsented} 
                onCheckedChange={(c) => setHasConsented(c as boolean)} 
                className="border-zinc-600 data-[state=checked]:bg-emerald-500"
              />
              <label htmlFor="consent" className="text-sm text-zinc-300 font-medium cursor-pointer">
                I understand this is an AI-generated script narrated by a generic voice.
              </label>
            </div>
          </div>

          <Button 
            disabled={!hasConsented || loading} 
            onClick={handleGenerateScript}
            className="bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Generate Narrative Script
          </Button>
        </CardContent>
      </Card>

      {script && (
        <Card className="border-emerald-900/50 bg-zinc-900 overflow-hidden shadow-2xl">
          <div className="bg-emerald-950/30 p-3 border-b border-emerald-900/50 flex justify-between items-center text-xs text-emerald-400 font-semibold tracking-wide">
            <div className="flex gap-4">
              <span>✓ AI-generated narration</span>
              <span>✓ Based on verified archive sources</span>
              <span>✓ Not the original voice</span>
            </div>
          </div>
          
          <CardContent className="p-6">
            {audioUrl ? (
              <div className="mb-6 p-4 bg-zinc-950 rounded-xl border border-zinc-800">
                <audio src={audioUrl} controls className="w-full h-10" />
              </div>
            ) : (
              <div className="mb-6">
                <Button 
                  onClick={handleGenerateAudio} 
                  disabled={loadingAudio}
                  variant="outline"
                  className="w-full bg-zinc-950 border-emerald-900 text-emerald-400 hover:bg-emerald-950/50 hover:text-emerald-300"
                >
                  {loadingAudio ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <PlayCircle className="w-4 h-4 mr-2" />}
                  Generate Audio Narration
                </Button>
              </div>
            )}

            <div className="prose prose-invert max-w-none">
              <h2 className="text-xl font-serif text-white mb-4">{topic}</h2>
              <div className="text-zinc-300 whitespace-pre-wrap font-serif leading-relaxed text-lg">
                {script}
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-zinc-950 border-t border-zinc-800 p-4">
            <Button variant="ghost" onClick={handleDownloadScript} className="text-zinc-400 hover:text-white ml-auto">
              <Download className="w-4 h-4 mr-2" /> Download Script Only
            </Button>
          </CardFooter>
        </Card>
      )}

    </div>
  )
}
