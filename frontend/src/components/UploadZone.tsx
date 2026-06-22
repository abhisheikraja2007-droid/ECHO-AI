'use client'

import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, File, AlertCircle } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

interface UploadZoneProps {
  archiveId: string
  onUploadSuccess: () => void
}

export default function UploadZone({ archiveId, onUploadSuccess }: UploadZoneProps) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return

    setUploading(true)
    setProgress(0)
    setError(null)

    // Using FormData to send to our mock upload API
    const formData = new FormData()
    formData.append('archiveId', archiveId)
    acceptedFiles.forEach(file => {
      formData.append('files', file)
    })

    try {
      // Fake progress for UX
      const progressInterval = setInterval(() => {
        setProgress(p => Math.min(p + 10, 90))
      }, 200)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      clearInterval(progressInterval)

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      setProgress(100)
      setTimeout(() => {
        setUploading(false)
        setProgress(0)
        onUploadSuccess()
      }, 500)

    } catch (err: any) {
      setError(err.message || 'An error occurred during upload')
      setUploading(false)
      setProgress(0)
    }
  }, [archiveId, onUploadSuccess])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'audio/mpeg': ['.mp3'],
      'audio/wav': ['.wav'],
      'audio/x-m4a': ['.m4a'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'video/mp4': ['.mp4'] // Just metadata for MVP
    }
  })

  return (
    <div className="w-full">
      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors duration-200 ease-in-out cursor-pointer flex flex-col items-center justify-center
          ${isDragActive ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-700 bg-zinc-900/50 hover:bg-zinc-800 hover:border-zinc-500'}
          ${isDragReject ? 'border-red-500 bg-red-500/10' : ''}
        `}
      >
        <input {...getInputProps()} />
        <UploadCloud className={`w-12 h-12 mb-4 ${isDragActive ? 'text-emerald-500' : 'text-zinc-500'}`} />
        <p className="text-lg font-medium text-zinc-200">
          {isDragActive ? 'Drop files here to preserve...' : 'Drag & drop files here'}
        </p>
        <p className="text-sm text-zinc-500 mt-2 max-w-md">
          Supports PDF, DOCX, TXT, MD, MP3, WAV, M4A, JPG, PNG, WEBP.
        </p>
      </div>

      {uploading && (
        <div className="mt-4 p-4 rounded-lg bg-zinc-900 border border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-zinc-300 flex items-center gap-2">
              <File className="w-4 h-4" /> Securely uploading and encrypting...
            </span>
            <span className="text-sm font-medium text-zinc-400">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2 bg-zinc-800" />
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 rounded-md bg-red-900/20 border border-red-900/50 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}
    </div>
  )
}
