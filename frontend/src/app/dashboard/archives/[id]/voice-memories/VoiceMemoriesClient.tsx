'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import { Mic, Clock, Lock, FileAudio } from 'lucide-react'

export default function VoiceMemoriesClient({ archiveId, initialAudioFiles }: { archiveId: string, initialAudioFiles: any[] }) {
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({})
  const supabase = createClient()

  useEffect(() => {
    // Generate signed URLs for private audio files
    const fetchUrls = async () => {
      const urls: Record<string, string> = {}
      for (const file of initialAudioFiles) {
        const { data } = await supabase.storage
          .from('legacy_archives')
          .createSignedUrl(file.storage_path, 3600)
        
        if (data?.signedUrl) {
          urls[file.id] = data.signedUrl
        }
      }
      setAudioUrls(urls)
    }
    fetchUrls()
  }, [initialAudioFiles, supabase])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {initialAudioFiles.length === 0 ? (
        <div className="col-span-full text-center py-20 border border-dashed border-zinc-800 rounded-xl text-zinc-500">
          No voice memories have been uploaded to this archive yet.
        </div>
      ) : (
        initialAudioFiles.map((file) => (
          <Card key={file.id} className="border-zinc-800 bg-zinc-900 overflow-hidden flex flex-col">
            <CardHeader className="bg-zinc-950 border-b border-zinc-800 p-4">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg font-semibold text-white flex items-center gap-2 truncate max-w-[70%]">
                  <FileAudio className="w-5 h-5 text-emerald-500 shrink-0" /> 
                  <span className="truncate">{file.file_name}</span>
                </CardTitle>
                <Badge variant="outline" className="bg-zinc-900 border-zinc-700 text-zinc-400">
                  <Lock className="w-3 h-3 mr-1" /> {file.privacy_level}
                </Badge>
              </div>
              <CardDescription className="text-xs text-zinc-500 flex items-center gap-2 mt-2">
                <Clock className="w-3 h-3" /> Uploaded {new Date(file.created_at).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="p-0 flex-1 flex flex-col">
              {/* Audio Player */}
              <div className="p-4 bg-zinc-900 border-b border-zinc-800">
                {audioUrls[file.id] ? (
                  <audio controls src={audioUrls[file.id]} className="w-full h-10" />
                ) : (
                  <div className="h-10 flex items-center justify-center text-sm text-zinc-500">
                    Loading secure audio stream...
                  </div>
                )}
              </div>

              {/* Simulated Transcript View */}
              <div className="p-4 flex-1 bg-zinc-950/50">
                <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Mic className="w-3 h-3" /> Extracted Transcript
                </h4>
                
                {file.status === 'Complete' ? (
                  <div className="space-y-4 text-sm text-zinc-300">
                    {/* For MVP, we show a placeholder indicating it was chunked to the graph. */}
                    <div className="flex gap-4 p-2 hover:bg-zinc-900 rounded transition-colors">
                      <span className="text-emerald-500/50 font-mono text-xs w-12 shrink-0">00:00</span>
                      <p>This audio file has been successfully transcribed and its knowledge chunks have been integrated into the Neo4j Knowledge Graph. You can chat with these memories in the RAG Chat.</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-zinc-500 italic">
                    Status: {file.status}. Transcript is not yet available.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}
      
    </div>
  )
}
