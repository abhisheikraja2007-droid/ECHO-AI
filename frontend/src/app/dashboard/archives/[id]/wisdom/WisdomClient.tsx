'use client'

import { useState } from 'react'
import { generateSummary } from './actions'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkles, Loader2, Calendar } from 'lucide-react'

export default function WisdomClient({ archiveId, initialSummaries }: { archiveId: string, initialSummaries: any[] }) {
  const [summaries, setSummaries] = useState(initialSummaries)
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState('Key Life Lessons')

  const handleGenerate = async () => {
    setLoading(true)
    try {
      await generateSummary(archiveId, type)
      // For MVP we just reload the page to get the fresh data since server actions revalidate
      window.location.reload()
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle>Generate New Insight</CardTitle>
          <CardDescription className="text-zinc-400">Select a perspective to interpret the stored graph knowledge.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <Select value={type} onValueChange={(val) => setType(val || 'Key Life Lessons')}>
            <SelectTrigger className="border-zinc-700 bg-zinc-950 w-[250px]">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
              <SelectItem value="Key Life Lessons">Key Life Lessons</SelectItem>
              <SelectItem value="Career Insights">Career Insights</SelectItem>
              <SelectItem value="Family Values">Family Values</SelectItem>
              <SelectItem value="Timeline">Timeline</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={handleGenerate} 
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
            Generate Summary
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {summaries.map(summary => (
          <Card key={summary.id} className="border-zinc-800 bg-zinc-900 text-zinc-100">
            <CardHeader className="border-b border-zinc-800 pb-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-500" />
                  {summary.summary_type}
                </CardTitle>
                <div className="text-sm text-zinc-500 flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(summary.created_at).toLocaleDateString()}
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="prose prose-invert max-w-none whitespace-pre-wrap text-zinc-300">
                {summary.content.text}
              </div>
            </CardContent>
          </Card>
        ))}
        
        {summaries.length === 0 && !loading && (
          <div className="text-center py-12 text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
            No wisdom summaries generated yet. Extract some entities, approve them to the graph, and generate a summary!
          </div>
        )}
      </div>
      
    </div>
  )
}
