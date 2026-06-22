import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAdminSupabase } from '@/lib/supabase/admin'
import { requireAuth } from '@/lib/auth/guards'

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    const supabase = await createClient()

    const formData = await req.formData()
    const archiveId = formData.get('archiveId') as string
    const files = formData.getAll('files') as File[]

    if (!archiveId || files.length === 0) {
      return NextResponse.json({ error: 'Missing archiveId or files' }, { status: 400 })
    }

    // Verify user has upload permissions using Admin Supabase to bypass RLS recursion
    const adminSupabase = getAdminSupabase()
    const { data: archive, error: archiveError } = await adminSupabase
      .from('archives')
      .select('owner_id')
      .eq('id', archiveId)
      .single()

    if (archiveError || !archive) {
      return NextResponse.json({ error: 'Archive not found' }, { status: 404 })
    }

    let isAllowed = archive.owner_id === user.id
    if (!isAllowed) {
      const { data: member } = await adminSupabase
        .from('archive_members')
        .select('can_upload')
        .eq('archive_id', archiveId)
        .eq('user_id', user.id)
        .single()
      isAllowed = !!member?.can_upload
    }

    if (!isAllowed) {
      return NextResponse.json({ error: 'Unauthorized to upload to this archive' }, { status: 403 })
    }

    // Process each file
    const uploadResults = await Promise.all(files.map(async (file) => {
      const fileExt = file.name.split('.').pop()
      const fileName = `${crypto.randomUUID()}.${fileExt}`
      const storagePath = `${archiveId}/${fileName}`

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('private_archives')
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) {
        throw new Error(`Storage upload failed: ${uploadError.message}`)
      }

      // Insert into file_assets
      const { data: asset, error: assetError } = await supabase
        .from('file_assets')
        .insert({
          archive_id: archiveId,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
          storage_path: storagePath,
          status: 'Uploaded'
        })
        .select('id')
        .single()

      if (assetError) {
        throw new Error(`Database insert failed: ${assetError.message}`)
      }

      // Insert ingestion job
      await supabase
        .from('ingestion_jobs')
        .insert({
          file_id: asset.id,
          archive_id: archiveId,
          status: 'Waiting for Processing'
        })

      return { fileName: file.name, success: true }
    }))

    return NextResponse.json({ success: true, results: uploadResults })

  } catch (error: any) {
    console.error('Upload Error:', error)
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}
