'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, Trash2, UserCheck, ShieldAlert, Download, Settings, Users, ClipboardList } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

import { 
  updateTrustee, 
  updateRetention, 
  softDeleteArchive, 
  restoreArchive, 
  permanentlyDeleteArchive, 
  initiateAccountDeletion 
} from './actions'

export default function DangerClient({ archiveId, initialData }: { archiveId: string, initialData: any }) {
  const router = useRouter()
  const supabase = createClient()
  
  const [loading, setLoading] = useState(false)
  const [trusteeEmail, setTrusteeEmail] = useState(initialData?.emergency_trustee_email || '')
  const [retentionMonths, setRetentionMonths] = useState(initialData?.retention_months || 120)
  const [isSoftDeleted, setIsSoftDeleted] = useState(!!initialData?.deleted_at)
  const [exportData, setExportData] = useState<any>(null)
  const [showExportModal, setShowExportModal] = useState(false)

  const handleSaveTrustee = async () => {
    setLoading(true)
    try {
      await updateTrustee(archiveId, trusteeEmail)
      alert("Emergency trustee updated successfully.")
      router.refresh()
    } catch (e: any) {
      alert("Failed to update trustee: " + e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveRetention = async () => {
    setLoading(true)
    try {
      await updateRetention(archiveId, retentionMonths)
      alert("Retention settings updated successfully.")
      router.refresh()
    } catch (e: any) {
      alert("Failed to update retention settings: " + e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSoftDelete = async () => {
    if (!confirm("Are you sure you want to soft delete this archive? Future generations won't be able to access it until restored.")) return
    
    setLoading(true)
    try {
      await softDeleteArchive(archiveId)
      alert("Archive has been soft deleted.")
      setIsSoftDeleted(true)
      router.push('/dashboard')
    } catch (e: any) {
      alert("Failed to soft delete archive: " + e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRestoreArchive = async () => {
    setLoading(true)
    try {
      await restoreArchive(archiveId)
      alert("Archive has been restored successfully.")
      setIsSoftDeleted(false)
      router.refresh()
    } catch (e: any) {
      alert("Failed to restore archive: " + e.message)
    } finally {
      setLoading(false)
    }
  }

  const handlePermanentDelete = async () => {
    const doubleCheck = prompt("Warning: This action is irreversible. Type 'PERMANENTLY DELETE ARCHIVE' to confirm:")
    if (doubleCheck !== 'PERMANENTLY DELETE ARCHIVE') {
      alert("Confirmation mismatch. Operation cancelled.")
      return
    }

    setLoading(true)
    try {
      await permanentlyDeleteArchive(archiveId)
      alert("Archive has been permanently deleted.")
      router.push('/dashboard')
    } catch (e: any) {
      alert("Failed to permanently delete: " + e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAccountDeletion = async () => {
    const doubleCheck = prompt("Warning: This will initiate account deletion. Type 'DELETE MY ACCOUNT' to confirm:")
    if (doubleCheck !== 'DELETE MY ACCOUNT') {
      alert("Confirmation mismatch. Operation cancelled.")
      return
    }

    setLoading(true)
    try {
      await initiateAccountDeletion()
      alert("Account deletion initiated. You will be signed out now.")
      await supabase.auth.signOut()
      router.push('/')
    } catch (e: any) {
      alert("Failed to delete account: " + e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleTriggerExport = async () => {
    setLoading(true)
    try {
      // Call the FastAPI export endpoint
      const response = await fetch(`http://localhost:8000/export/${archiveId}`)
      if (!response.ok) {
        throw new Error("HTTP error " + response.status)
      }
      const data = await response.json()
      setExportData(data)
      setShowExportModal(true)
      
      // Also register this request in export_requests table
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from('export_requests').insert({
          archive_id: archiveId,
          requested_by: user.id,
          status: 'Completed',
          manifest_path: `export_${archiveId}.json`
        })
      }
    } catch (e: any) {
      alert("Failed to generate export: " + e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadExport = () => {
    if (!exportData) return
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `archive_export_${archiveId}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      
      {/* Settings Navigation Bar */}
      <div className="flex border-b border-zinc-800 pb-4 gap-4">
        <Link href={`/dashboard/archives/${archiveId}/settings/access`} className="flex items-center gap-2 text-zinc-400 hover:text-white px-3 py-2 text-sm rounded-md transition-colors">
          <Users className="w-4 h-4" /> Access & Sharing
        </Link>
        <Link href={`/dashboard/archives/${archiveId}/settings/audit`} className="flex items-center gap-2 text-zinc-400 hover:text-white px-3 py-2 text-sm rounded-md transition-colors">
          <ClipboardList className="w-4 h-4" /> Audit & Export
        </Link>
        <Link href={`/dashboard/archives/${archiveId}/settings/danger`} className="flex items-center gap-2 text-red-400 bg-red-950/20 px-3 py-2 text-sm rounded-md font-semibold border border-red-900/30">
          <Settings className="w-4 h-4 text-red-400" /> Danger Zone
        </Link>
      </div>

      {/* Emergency Trustee Nomination */}
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-zinc-100">
            <UserCheck className="w-5 h-5 text-emerald-500" /> Nominate Emergency Trustee
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Nominate a trusted individual who can gain access to this archive if your account becomes inactive or in case of emergency.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input 
              type="email"
              placeholder="Trustee Email Address"
              value={trusteeEmail}
              onChange={e => setTrusteeEmail(e.target.value)}
              className="bg-zinc-950 border-zinc-700 max-w-md text-white"
            />
            <Button 
              onClick={handleSaveTrustee} 
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              Save Trustee
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Retention Settings */}
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-zinc-100">
            <Settings className="w-5 h-5 text-blue-500" /> Archive Retention Settings
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Specify the default data preservation window for this archive. Defaults to 120 months (10 years).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2">
              <Input 
                type="number"
                value={retentionMonths}
                onChange={e => setRetentionMonths(parseInt(e.target.value) || 120)}
                className="bg-zinc-950 border-zinc-700 text-white w-32"
              />
              <span className="text-zinc-400 text-sm">Months</span>
            </div>
            <Button 
              onClick={handleSaveRetention} 
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 text-white"
            >
              Update Retention
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Fast Export */}
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-zinc-100">
            <Download className="w-5 h-5 text-yellow-500" /> Export Digital Archive Manifest
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Download your archive data as a machine-readable JSON manifest containing metadata, approved transcripts, knowledge graphs, and consent records.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleTriggerExport} 
            disabled={loading}
            className="bg-yellow-600 hover:bg-yellow-500 text-black font-semibold flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Request JSON Export
          </Button>
        </CardContent>
      </Card>

      {/* Deletion & Destruction Zone */}
      <Card className="border-red-950 bg-red-950/10 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-400">
            <ShieldAlert className="w-5 h-5 text-red-500" /> Deletion & Destruction Controls
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Irreversible archival settings. Soft-deletion temporarily hides the archive; permanent deletion scrubs all records, and account deletion deletes all archives.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-red-950/20 border border-red-900/20 rounded-lg">
            <div>
              <div className="font-semibold text-white">Soft Delete Archive</div>
              <div className="text-sm text-zinc-400 mt-1">Temporarily disable the archive. It can be restored within 30 days.</div>
            </div>
            {isSoftDeleted ? (
              <Button onClick={handleRestoreArchive} disabled={loading} className="bg-emerald-700 hover:bg-emerald-600 text-white shrink-0">
                Restore Archive
              </Button>
            ) : (
              <Button onClick={handleSoftDelete} disabled={loading} className="bg-red-800/60 hover:bg-red-700 text-white shrink-0">
                Soft Delete
              </Button>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-red-950/20 border border-red-900/20 rounded-lg">
            <div>
              <div className="font-semibold text-white">Permanently Destroy Archive</div>
              <div className="text-sm text-zinc-400 mt-1">Physically wipe all files, transcripts, knowledge graphs, and relations. This is irreversible.</div>
            </div>
            <Button onClick={handlePermanentDelete} disabled={loading} className="bg-red-900 hover:bg-red-800 text-white shrink-0">
              <Trash2 className="w-4 h-4 mr-2" /> Permanent Destroy
            </Button>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-red-950/20 border border-red-900/20 rounded-lg">
            <div>
              <div className="font-semibold text-white">Delete User Account</div>
              <div className="text-sm text-zinc-400 mt-1">Initiate full account destruction, which cleans up all archives and consents.</div>
            </div>
            <Button onClick={handleAccountDeletion} disabled={loading} className="bg-red-950 hover:bg-red-900 text-white border border-red-700 shrink-0">
              Destroy Account
            </Button>
          </div>

        </CardContent>
      </Card>

      {/* Export Manifest Modal */}
      {showExportModal && exportData && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="bg-zinc-950 border-zinc-800 max-w-2xl w-full text-white max-h-[85vh] flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-yellow-500">
                <span>Export Generated Successfully!</span>
                <Badge className="bg-emerald-500/20 text-emerald-400">JSON Format</Badge>
              </CardTitle>
              <CardDescription className="text-zinc-400">
                Preview your legacy data schema below. Click download to save the full file.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto space-y-4">
              <div className="bg-zinc-900 p-4 rounded-md border border-zinc-800 overflow-x-auto text-xs font-mono max-h-[40vh] text-zinc-300">
                <pre>{JSON.stringify({
                  version: exportData.version,
                  archive_metadata: exportData.archive_metadata,
                  files_count: exportData.files?.length,
                  knowledge_graph_nodes_count: exportData.knowledge_graph?.nodes?.length,
                  knowledge_graph_relationships_count: exportData.knowledge_graph?.relationships?.length
                }, null, 2)}</pre>
              </div>
            </CardContent>
            <div className="p-6 border-t border-zinc-800 flex justify-end gap-2 shrink-0">
              <Button variant="outline" onClick={() => setShowExportModal(false)} className="border-zinc-700 hover:bg-zinc-800 text-white">
                Close
              </Button>
              <Button onClick={handleDownloadExport} className="bg-yellow-600 hover:bg-yellow-500 text-black font-semibold">
                Download JSON Manifest
              </Button>
            </div>
          </Card>
        </div>
      )}

    </div>
  )
}
