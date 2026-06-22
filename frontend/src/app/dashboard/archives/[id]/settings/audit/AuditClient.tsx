'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Download, Activity, PackageOpen, Loader2, Users, ClipboardList, Settings } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function AuditClient({ archiveId, initialAudits, initialExports }: { archiveId: string, initialAudits: any[], initialExports: any[] }) {
  const [exports, setExports] = useState(initialExports)
  const [requesting, setRequesting] = useState(false)

  const handleRequestExport = async () => {
    setRequesting(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
      const { data, error } = await supabase.from('export_requests').insert({
        archive_id: archiveId,
        user_id: user.id,
        status: 'pending'
      }).select('*, profiles(email)').single()
      
      if (!error && data) {
        setExports([data, ...exports])
        alert("Export request submitted. An email will be sent when your zip file is ready.")
      }
    }
    setRequesting(false)
  }

  return (
    <div className="space-y-6">
      
      {/* Settings Navigation Bar */}
      <div className="flex border-b border-zinc-800 pb-4 gap-4">
        <Link href={`/dashboard/archives/${archiveId}/settings/access`} className="flex items-center gap-2 text-zinc-400 hover:text-white px-3 py-2 text-sm rounded-md transition-colors">
          <Users className="w-4 h-4" /> Access & Sharing
        </Link>
        <Link href={`/dashboard/archives/${archiveId}/settings/audit`} className="flex items-center gap-2 text-emerald-400 bg-emerald-950/20 px-3 py-2 text-sm rounded-md font-semibold border border-emerald-900/30">
          <ClipboardList className="w-4 h-4 text-emerald-400" /> Audit & Export
        </Link>
        <Link href={`/dashboard/archives/${archiveId}/settings/danger`} className="flex items-center gap-2 text-zinc-400 hover:text-white px-3 py-2 text-sm rounded-md transition-colors">
          <Settings className="w-4 h-4" /> Danger Zone
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Activity Log */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-500" /> Recent Activity Log
              </CardTitle>
              <CardDescription className="text-zinc-400">
                A permanent, immutable record of all data access and modifications.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {initialAudits.length === 0 ? (
                <div className="text-sm text-zinc-500 py-10 text-center">No activity recorded yet.</div>
              ) : (
                <div className="space-y-4">
                  {initialAudits.map(log => (
                    <div key={log.id} className="flex flex-col sm:flex-row justify-between sm:items-center py-3 border-b border-zinc-800/50 last:border-0 gap-2">
                      <div>
                        <div className="text-sm font-medium text-zinc-200">
                          <span className="text-emerald-400">{log.profiles?.email || 'Unknown User'}</span> performed <Badge variant="outline" className="ml-1 bg-zinc-950 text-zinc-300">{log.action}</Badge>
                        </div>
                        <div className="text-xs text-zinc-500 mt-1 font-mono">
                          Resource: {log.resource_type} ({log.resource_id})
                        </div>
                      </div>
                      <div className="text-xs text-zinc-500 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Export Requests */}
        <div className="space-y-4">
          <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PackageOpen className="w-5 h-5 text-purple-500" /> Data Export
              </CardTitle>
              <CardDescription className="text-zinc-400">
                Request a full, encrypted backup of all documents, audio files, and knowledge graph data.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Button 
                onClick={handleRequestExport} 
                disabled={requesting}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                {requesting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                Request Full Export
              </Button>
              
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Past Requests</h3>
                {exports.length === 0 ? (
                  <div className="text-xs text-zinc-600">No previous export requests.</div>
                ) : (
                  exports.map(exp => (
                    <div key={exp.id} className="p-3 bg-zinc-950 rounded border border-zinc-800 text-sm flex justify-between items-center">
                      <div>
                        <div className="text-zinc-300">{new Date(exp.created_at).toLocaleDateString()}</div>
                        <div className="text-xs text-zinc-500">{exp.profiles?.email}</div>
                      </div>
                      <Badge variant={exp.status === 'completed' ? 'default' : 'secondary'} className={exp.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'}>
                        {exp.status}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}
