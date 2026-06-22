'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Loader2, Bot, User, AlertTriangle, MessageSquare, Flag } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

const WORKER_URL = process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:8000'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  confidence?: 'High' | 'Medium' | 'Low'
  sources?: string[]
}

export default function ChatClient({ archiveId, userId }: { archiveId: string, userId: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  
  // Settings
  const [mode, setMode] = useState('Direct Answer')
  const [saveHistory, setSaveHistory] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(`${WORKER_URL}/chat/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          archive_id: archiveId,
          user_id: userId,
          session_id: sessionId,
          question: userMsg.content,
          mode,
          save_history: saveHistory
        })
      })

      if (!res.ok) throw new Error('Failed to fetch response')
      
      const data = await res.json()
      if (data.session_id && !sessionId) {
        setSessionId(data.session_id)
      }

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.answer,
        confidence: data.confidence,
        sources: data.sources
      }
      setMessages(prev => [...prev, botMsg])

    } catch (err) {
      console.error(err)
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'I encountered an error trying to process your request. Please ensure the backend is running.',
        confidence: 'Low'
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      
      {/* Settings Bar */}
      <div className="p-3 border-b border-zinc-800 bg-zinc-900 flex flex-wrap gap-4 justify-between items-center text-sm">
        <div className="flex items-center gap-3">
          <Label className="text-zinc-400">Response Mode</Label>
          <Select value={mode} onValueChange={(val) => setMode(val || 'Direct Answer')}>
            <SelectTrigger className="w-[180px] h-8 bg-zinc-950 border-zinc-700">
              <SelectValue placeholder="Mode" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
              <SelectItem value="Direct Answer">Direct Answer</SelectItem>
              <SelectItem value="Storytelling">Storytelling</SelectItem>
              <SelectItem value="Lessons Learned">Lessons Learned</SelectItem>
              <SelectItem value="Simple Explanation for Children">Simple for Children</SelectItem>
              <SelectItem value="Research Summary">Research Summary</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-center gap-2">
          <Switch 
            id="save-history" 
            checked={saveHistory} 
            onCheckedChange={setSaveHistory}
            className="data-[state=checked]:bg-emerald-500"
          />
          <Label htmlFor="save-history" className="text-zinc-400 cursor-pointer">
            Opt-in to save history
          </Label>
        </div>
      </div>

      {/* Chat Area */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="max-w-3xl mx-auto space-y-6 pb-6">
          
          {messages.length === 0 && (
            <div className="text-center py-20 px-4 space-y-4 text-zinc-500">
              <MessageSquare className="w-12 h-12 mx-auto opacity-20" />
              <p className="text-lg">What would you like to know about this archive?</p>
              <p className="text-sm">Try asking about career insights, important life events, or family traditions.</p>
            </div>
          )}

          {messages.map(msg => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-emerald-900/50 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-emerald-500" />
                </div>
              )}

              <div className={`flex flex-col gap-1 max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                
                {/* Status bar for Assistant */}
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 text-xs mb-1">
                    {msg.confidence === 'Low' ? (
                      <span className="flex items-center text-red-400"><AlertTriangle className="w-3 h-3 mr-1"/> Low Confidence Fallback</span>
                    ) : (
                      <span className="text-emerald-500/80">Project Echo AI</span>
                    )}
                  </div>
                )}

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-emerald-600 text-white rounded-tr-sm' 
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-tl-sm whitespace-pre-wrap'
                }`}>
                  {msg.content}
                </div>

                {/* Sources & Feedback */}
                {msg.role === 'assistant' && msg.confidence !== 'Low' && (
                  <div className="mt-2 flex items-center gap-4 text-xs text-zinc-500">
                    <div className="flex flex-wrap gap-1">
                      <span className="font-semibold text-zinc-400">Sources used:</span>
                      {msg.sources?.map((s, i) => (
                        <span key={i} className="bg-zinc-800 px-2 py-0.5 rounded text-zinc-300">
                          {s}
                        </span>
                      ))}
                    </div>
                    
                    <button className="flex items-center hover:text-red-400 transition-colors ml-auto">
                      <Flag className="w-3 h-3 mr-1" /> Report incorrect
                    </button>
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-zinc-400" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-4 justify-start">
               <div className="w-8 h-8 rounded-full bg-emerald-900/50 flex items-center justify-center shrink-0 animate-pulse">
                <Bot className="w-5 h-5 text-emerald-500/50" />
              </div>
              <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl rounded-tl-sm flex items-center gap-2 text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin" /> Searching knowledge graph...
              </div>
            </div>
          )}

        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-900/50">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto flex gap-2">
          <Input 
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask a question about the archive..."
            disabled={loading}
            className="flex-1 bg-zinc-950 border-zinc-700 h-12 rounded-xl text-white placeholder:text-zinc-600 focus-visible:ring-emerald-500"
          />
          <Button 
            type="submit" 
            disabled={loading || !input.trim()}
            className="h-12 w-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shrink-0 p-0"
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
        <div className="text-center mt-2 text-xs text-zinc-600">
          AI may hallucinate. All provided answers should be verified using the attached source citations.
        </div>
      </div>
      
    </div>
  )
}
