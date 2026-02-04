'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent } from '@/components/ui/card'
import { Upload, X, FileImage, CheckCircle, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ImageUploadProps {
  onUpload: (url: string) => void
  onRemove?: () => void
  currentUrl?: string | null
  bucket?: string
  folder?: string
  maxSize?: number // in MB
  className?: string
  disabled?: boolean
}

export function ImageUpload({ 
  onUpload, 
  onRemove,
  currentUrl, 
  bucket = 'person-photos',
  folder = 'images',
  maxSize = 5,
  className,
  disabled = false
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Only JPEG, PNG, and WebP are allowed.')
      return
    }

    // Validate file size
    const maxSizeBytes = maxSize * 1024 * 1024
    if (file.size > maxSizeBytes) {
      setError(`File too large. Maximum size is ${maxSize}MB.`)
      return
    }

    setError(null)
    setUploading(true)
    setUploadProgress(0)

    try {
      // Create FormData for upload
      const formData = new FormData()
      formData.append('file', file)
      formData.append('bucket', bucket)
      formData.append('folder', folder)

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90))
      }, 200)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Upload failed')
      }

      const data = await response.json()
      onUpload(data.data.url)
      
    } catch (err) {
      console.error('Upload error:', err)
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }, [onUpload, bucket, folder, maxSize])

  const handleRemove = useCallback(async () => {
    if (!currentUrl) return

    try {
      // Extract filename from URL
      const urlParts = currentUrl.split('/')
      const filename = urlParts[urlParts.length - 1]

      const response = await fetch(`/api/upload?filename=${filename}&bucket=${bucket}&folder=${folder}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Delete failed')
      }

      onRemove?.()
      
    } catch (err) {
      console.error('Delete error:', err)
      setError(err instanceof Error ? err.message : 'Delete failed')
    }
  }, [currentUrl, bucket, folder, onRemove])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxSize: maxSize * 1024 * 1024,
    multiple: false,
    disabled: disabled || uploading,
  })

  return (
    <Card className={cn('w-full', className)}>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Current Image */}
          {currentUrl ? (
            <div className="relative">
              <img
                src={currentUrl}
                alt="Current image"
                className="w-full h-48 object-cover rounded-lg border"
              />
              
              {/* Remove Button */}
              {!disabled && onRemove && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={handleRemove}
                  disabled={uploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}

              {/* Success Indicator */}
              <div className="absolute top-2 left-2 bg-green-500 text-white p-2 rounded-full">
                <CheckCircle className="h-4 w-4" />
              </div>
            </div>
          ) : (
            /* Drop Zone */
            <div
              {...getRootProps()}
              className={cn(
                'border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer transition-colors',
                isDragActive && 'border-blue-500 bg-blue-50',
                disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              <input {...getInputProps()} />
              
              <div className="space-y-4">
                {/* Upload Icon */}
                <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                  {isDragActive ? (
                    <FileImage className="h-8 w-8 text-blue-600" />
                  ) : (
                    <Upload className="h-8 w-8 text-gray-600" />
                  )}
                </div>

                {/* Upload Text */}
                <div>
                  {isDragActive ? (
                    <p className="text-blue-600 font-medium">
                      Drop the image here...
                    </p>
                  ) : (
                    <div>
                      <p className="text-gray-600 font-medium mb-2">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-gray-500 text-sm">
                        JPEG, PNG, or WebP (max. {maxSize}MB)
                      </p>
                    </div>
                  )}
                </div>

                {/* File Type Icons */}
                <div className="flex justify-center gap-2 text-gray-400">
                  <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                    <span className="text-xs font-bold">JPG</span>
                  </div>
                  <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                    <span className="text-xs font-bold">PNG</span>
                  </div>
                  <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                    <span className="text-xs font-bold">WEB</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Upload Progress */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-800">
                  <p className="font-medium">Upload Error</p>
                  <p className="text-red-600">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Instructions */}
          {currentUrl && (
            <div className="text-sm text-gray-600 text-center">
              <p>Click "Choose New Photo" to replace the current image</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}