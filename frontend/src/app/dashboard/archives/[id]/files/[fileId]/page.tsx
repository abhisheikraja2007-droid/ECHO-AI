import { createClient } from '@/lib/supabase/server'
import { requireArchivePermission } from '@/lib/auth/guards'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import FileGovernance from './FileGovernance'

export default async function FilePreviewPage({
  params
}: {
  params: Promise<{ id: string, fileId: string }>
}) {
  const resolvedParams = await params
  const { id: archiveId, fileId } = resolvedParams

  await requireArchivePermission(archiveId, 'can_view')
  const supabase = await createClient()

  // Fetch File Data
  const { data: file } = await supabase
    .from('file_assets')
    .select('*')
    .eq('id', fileId)
    .single()

  if (!file) return notFound()

  // Get a signed URL for preview (valid for 1 hour)
  const { data: signedUrlData } = await supabase
    .storage
    .from('private_archives')
    .createSignedUrl(file.storage_path, 3600)

  const signedUrl = signedUrlData?.signedUrl

  const isImage = file.file_type.startsWith('image/')
  const isAudio = file.file_type.startsWith('audio/')
  const isVideo = file.file_type.startsWith('video/')
  
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Link href={`/dashboard/archives/${archiveId}`} className="flex items-center text-zinc-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Archive
      </Link>

      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="break-all">{file.file_name}</CardTitle>
          <div className="text-sm text-zinc-500">
            Uploaded on {new Date(file.created_at).toLocaleString()} • {file.file_type} • Status: {file.status}
          </div>
        </CardHeader>
        <CardContent className="flex justify-center bg-zinc-950/50 p-6 rounded-b-xl min-h-[300px] items-center border-t border-zinc-800">
          {!signedUrl ? (
            <div className="text-red-500">Failed to generate preview URL.</div>
          ) : isImage ? (
            <img src={signedUrl} alt={file.file_name} className="max-w-full max-h-[70vh] object-contain rounded-md" />
          ) : isAudio ? (
            <audio controls src={signedUrl} className="w-full max-w-md" />
          ) : isVideo ? (
            <div className="text-center">
              <video controls src={signedUrl} className="max-w-full max-h-[50vh] rounded-md mb-4" />
              <p className="text-sm text-zinc-500">Note: Video processing is metadata-only in MVP.</p>
            </div>
          ) : (
            <div className="text-center text-zinc-400 space-y-4">
              <p>Preview not available directly in the browser for this file type.</p>
              <a 
                href={signedUrl} 
                download={file.file_name} 
                className="inline-block bg-white text-zinc-900 px-4 py-2 rounded-md font-medium hover:bg-zinc-200"
              >
                Download File
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      <FileGovernance archiveId={archiveId} file={file} />
    </div>
  )
}
