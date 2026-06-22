import { createClient } from '@/lib/supabase/server'
import { getAdminSupabase } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
  FolderOpen,
  MessageSquare,
  Network,
  Settings,
  Sparkles,
  Users,
  Mic,
  Calendar,
  ChevronLeft
} from 'lucide-react'

export default async function ArchiveLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const archiveId = resolvedParams.id
  
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const adminSupabase = getAdminSupabase()

  // Fetch Archive Metadata to verify access using admin client
  const { data: archive, error } = await adminSupabase
    .from('archives')
    .select('name')
    .eq('id', archiveId)
    .single()

  if (error || !archive) {
    redirect('/dashboard')
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Archive Sub-navigation Sidebar */}
      <aside className="w-56 shrink-0 border-r border-zinc-800 bg-zinc-900/30 flex flex-col overflow-y-auto">
        <div className="p-4 border-b border-zinc-800">
          <Link href="/dashboard" className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors mb-4">
            <ChevronLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <h2 className="font-semibold text-white truncate" title={archive.name}>{archive.name}</h2>
          <p className="text-xs text-emerald-500 mt-1">Archive Active</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <div className="mb-4">
            <p className="px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Knowledge Base</p>
            <Link href={`/dashboard/archives/${archiveId}`} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
              <FolderOpen className="h-4 w-4" /> Files & Uploads
            </Link>
            <Link href={`/dashboard/archives/${archiveId}/graph`} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
              <Network className="h-4 w-4" /> Knowledge Graph
            </Link>
          </div>

          <div className="mb-4">
            <p className="px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Experiences</p>
            <Link href={`/dashboard/archives/${archiveId}/chat`} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
              <MessageSquare className="h-4 w-4" /> AI Chat
            </Link>
            <Link href={`/dashboard/archives/${archiveId}/storytelling`} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
              <Sparkles className="h-4 w-4" /> Storytelling
            </Link>
            <Link href={`/dashboard/archives/${archiveId}/wisdom`} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
              <Sparkles className="h-4 w-4" /> Wisdom & Insights
            </Link>
            <Link href={`/dashboard/archives/${archiveId}/voice-memories`} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
              <Mic className="h-4 w-4" /> Voice Memories
            </Link>
            <Link href={`/dashboard/archives/${archiveId}/timeline`} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
              <Calendar className="h-4 w-4" /> Timeline
            </Link>
          </div>

          <div className="mb-4">
            <p className="px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Administration</p>
            <Link href={`/dashboard/archives/${archiveId}/settings/access`} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
              <Users className="h-4 w-4" /> Access & Sharing
            </Link>
            <Link href={`/dashboard/archives/${archiveId}/settings/danger`} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors">
              <Settings className="h-4 w-4" /> Settings
            </Link>
          </div>
        </nav>
      </aside>

      {/* Main Content Area for the Archive */}
      <main className="flex-1 overflow-auto">
        <div className="min-h-full h-full relative">
          {children}
        </div>
      </main>
    </div>
  )
}
