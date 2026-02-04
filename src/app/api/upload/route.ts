import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser, requireMinimumRole } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// Helper function to check file type
function isImageFile(file: File): boolean {
  const validTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp'
  ]
  return validTypes.includes(file.type)
}

// Helper function to get file extension
function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || ''
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication and authorization
    const user = await requireMinimumRole('admin')
    
    const formData = await request.formData()
    const file = formData.get('file') as File
    const bucket = formData.get('bucket') as string || 'person-photos'
    const folder = formData.get('folder') as string || 'images'

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Validate file type
    if (!isImageFile(file)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 5MB.' },
        { status: 400 }
      )
    }

    // Validate bucket name
    const allowedBuckets = ['person-photos', 'family-logos']
    if (!allowedBuckets.includes(bucket)) {
      return NextResponse.json(
        { error: 'Invalid bucket name' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const fileExtension = getFileExtension(file.name)
    const uniqueFilename = `${uuidv4()}.${fileExtension}`
    const filePath = `${folder}/${uniqueFilename}`

    // Initialize Supabase client
    const supabase = createClient()

    // Get current family ID from user profile
    const { data: profile } = await supabase
      .from('app_users')
      .select('family_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
    }

    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json(
        { error: 'Failed to upload file' },
        { status: 500 }
      )
    }

    // Get public URL for the uploaded file
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath)

    console.log('File uploaded successfully:', {
      filename: uniqueFilename,
      path: filePath,
      url: publicUrl,
      bucket,
      familyId: profile.family_id,
      uploadedBy: user.id
    })

    return NextResponse.json({
      success: true,
      data: {
        filename: uniqueFilename,
        path: filePath,
        url: publicUrl,
        bucket,
        size: file.size,
        type: file.type
      }
    })

  } catch (error) {
    console.error('Upload API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Handle DELETE requests for removing files
export async function DELETE(request: NextRequest) {
  try {
    const user = await requireMinimumRole('admin')
    
    const { searchParams } = new URL(request.url)
    const filename = searchParams.get('filename')
    const bucket = searchParams.get('bucket') as string || 'person-photos'
    const folder = searchParams.get('folder') as string || 'images'

    if (!filename) {
      return NextResponse.json(
        { error: 'Filename is required' },
        { status: 400 }
      )
    }

    const filePath = `${folder}/${filename}`
    const supabase = createClient()

    // Delete file from Supabase Storage
    const { error: deleteError } = await supabase.storage
      .from(bucket)
      .remove([filePath])

    if (deleteError) {
      console.error('Delete error:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete file' },
        { status: 500 }
      )
    }

    console.log('File deleted successfully:', {
      filename,
      path: filePath,
      bucket,
      deletedBy: user.id
    })

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully'
    })

  } catch (error) {
    console.error('Delete API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}