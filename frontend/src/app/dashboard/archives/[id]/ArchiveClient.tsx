'use client'

import { useState } from 'react'
import UploadZone from '@/components/UploadZone'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trash2, Eye, RefreshCw, AlertTriangle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { deleteFile, processNextStep } from './actions'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export default function ArchiveClient({ archiveId, initialFiles }: { archiveId: string, initialFiles: any[] }) {
  const router = useRouter()
  const [files, setFiles] = useState(initialFiles)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [fileToDelete, setFileToDelete] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const handleUploadSuccess = () => {
    router.refresh()
  }

  const handleDeleteConfirm = async () => {
    if (!fileToDelete) return
    try {
      await deleteFile(archiveId, fileToDelete)
      setFiles(files.filter(f => f.id !== fileToDelete))
      setDeleteModalOpen(false)
      router.refresh()
    } catch (e) {
      console.error(e)
    }
  }

  const handleSimulateProcessing = async () => {
    setProcessing(true)
    await processNextStep(archiveId)
    router.refresh()
    setTimeout(() => setProcessing(false), 500)
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Complete': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
      case 'Failed': return 'bg-red-500/10 text-red-500 border-red-500/20'
      case 'Uploaded': return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
      default: return 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle>Add to Archive</CardTitle>
        </CardHeader>
        <CardContent>
          <UploadZone archiveId={archiveId} onUploadSuccess={handleUploadSuccess} />
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Archived Files</CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSimulateProcessing}
            disabled={processing}
            className="border-zinc-700 bg-zinc-950 hover:bg-zinc-800 text-zinc-300"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${processing ? 'animate-spin' : ''}`} />
            Simulate Processing
          </Button>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <div className="text-center py-10 text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
              No files have been added to this archive yet.
            </div>
          ) : (
            <div className="rounded-md border border-zinc-800 overflow-hidden">
              <Table>
                <TableHeader className="bg-zinc-950">
                  <TableRow className="border-zinc-800 hover:bg-zinc-950/50">
                    <TableHead className="text-zinc-400">File Name</TableHead>
                    <TableHead className="text-zinc-400">Type</TableHead>
                    <TableHead className="text-zinc-400">Status</TableHead>
                    <TableHead className="text-zinc-400">Date</TableHead>
                    <TableHead className="text-zinc-400 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {files.map((file) => (
                    <TableRow key={file.id} className="border-zinc-800 hover:bg-zinc-800/50">
                      <TableCell className="font-medium text-zinc-200">{file.file_name}</TableCell>
                      <TableCell className="text-zinc-400 text-xs font-mono">{file.file_type.split('/')[1] || file.file_type}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor(file.status)}>
                          {file.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-zinc-400 text-sm">
                        {new Date(file.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Link 
                            href={`/dashboard/archives/${archiveId}/files/${file.id}`}
                            className="inline-flex items-center justify-center h-8 w-8 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-colors"
                            title="Preview"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-zinc-400 hover:text-red-400" 
                            title="Delete"
                            onClick={() => { setFileToDelete(file.id); setDeleteModalOpen(true); }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500">
              <AlertTriangle className="h-5 w-5" /> Confirm Deletion
            </DialogTitle>
            <DialogDescription className="text-zinc-400 pt-3">
              This action cannot be undone. This will permanently delete the file from the digital legacy archive and remove it from our secure servers.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)} className="border-zinc-700 hover:bg-zinc-800">
              Cancel
            </Button>
            <Button onClick={handleDeleteConfirm} className="bg-red-900 text-red-100 hover:bg-red-800">
              Permanently Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
