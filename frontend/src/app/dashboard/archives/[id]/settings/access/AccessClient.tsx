'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { UserPlus, Shield, Beaker, Trash2, Mail, Users, ClipboardList, Settings } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function AccessClient({ archiveId, initialMembers }: { archiveId: string, initialMembers: any[] }) {
  const [inviteEmail, setInviteEmail] = useState('')
  const [members, setMembers] = useState(initialMembers)
  
  // Basic mock flags for invite
  const [isResearcher, setIsResearcher] = useState(false)
  const [canContribute, setCanContribute] = useState(false)

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteEmail) return
    
    const supabase = createClient()
    
    // For MVP, we'll insert into our new invitations table
    const { error } = await supabase.from('archive_invitations').insert({
      archive_id: archiveId,
      email: inviteEmail,
      role_flags: { can_view: true, can_ask: true, is_researcher: isResearcher, can_contribute: canContribute }
    })
    
    if (error) {
      alert("Failed to send invite: " + error.message)
    } else {
      alert("Invitation sent to " + inviteEmail)
      setInviteEmail('')
    }
  }

  const handleRevoke = async (memberId: string) => {
    const supabase = createClient()
    const { error } = await supabase.from('archive_members').delete().eq('id', memberId)
    if (!error) {
      setMembers(members.filter(m => m.id !== memberId))
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Settings Navigation Bar */}
      <div className="flex border-b border-zinc-800 pb-4 gap-4">
        <Link href={`/dashboard/archives/${archiveId}/settings/access`} className="flex items-center gap-2 text-emerald-400 bg-emerald-950/20 px-3 py-2 text-sm rounded-md font-semibold border border-emerald-900/30">
          <Users className="w-4 h-4 text-emerald-400" /> Access & Sharing
        </Link>
        <Link href={`/dashboard/archives/${archiveId}/settings/audit`} className="flex items-center gap-2 text-zinc-400 hover:text-white px-3 py-2 text-sm rounded-md transition-colors">
          <ClipboardList className="w-4 h-4" /> Audit & Export
        </Link>
        <Link href={`/dashboard/archives/${archiveId}/settings/danger`} className="flex items-center gap-2 text-zinc-400 hover:text-white px-3 py-2 text-sm rounded-md transition-colors">
          <Settings className="w-4 h-4" /> Danger Zone
        </Link>
      </div>
      
      {/* Invite Section */}
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-500" /> Invite New Member
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleInvite} className="space-y-4">
            <div className="flex gap-2">
              <Input 
                type="email"
                placeholder="Email address"
                value={inviteEmail}
                onChange={e => setInviteEmail(e.target.value)}
                className="bg-zinc-950 border-zinc-700"
              />
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white shrink-0">
                Send Invite
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-6 pt-2">
              <div className="flex items-center space-x-2">
                <Switch id="contribute" checked={canContribute} onCheckedChange={setCanContribute} />
                <label htmlFor="contribute" className="text-sm text-zinc-400">Can add family contributions</label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="research" checked={isResearcher} onCheckedChange={setIsResearcher} />
                <label htmlFor="research" className="text-sm text-zinc-400 flex items-center gap-1">
                  <Beaker className="w-4 h-4 text-purple-400" /> Research Mode (Anonymized)
                </label>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Members List */}
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-500" /> Current Access List
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {members.map(member => (
              <div key={member.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-zinc-950 rounded-lg border border-zinc-800 gap-4">
                <div>
                  <div className="font-semibold text-white flex items-center gap-2">
                    {member.profiles?.full_name || member.profiles?.email}
                    {member.role === 'owner' && <Badge className="bg-amber-500/20 text-amber-500 hover:bg-amber-500/20">Owner</Badge>}
                  </div>
                  <div className="text-sm text-zinc-500 flex items-center gap-1 mt-1">
                    <Mail className="w-3 h-3" /> {member.profiles?.email}
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 items-center">
                  {member.is_researcher && <Badge variant="outline" className="border-purple-500/30 text-purple-400">Researcher</Badge>}
                  {member.can_contribute && <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">Contributor</Badge>}
                  {member.can_manage && member.role !== 'owner' && <Badge variant="outline" className="border-blue-500/30 text-blue-400">Manager</Badge>}
                  
                  {member.role !== 'owner' && (
                    <Button variant="ghost" size="sm" onClick={() => handleRevoke(member.id)} className="text-red-400 hover:text-red-300 hover:bg-red-400/10 ml-2">
                      <Trash2 className="w-4 h-4 mr-1" /> Revoke
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

    </div>
  )
}
