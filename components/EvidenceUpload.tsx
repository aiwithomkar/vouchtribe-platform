'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Upload, X, FileText, Image, Loader2 } from 'lucide-react'

interface EvidenceUploadProps {
  urls: string[]
  onChange: (urls: string[]) => void
  maxFiles?: number
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
const MAX_SIZE = 5 * 1024 * 1024 // 5MB
const TYPE_LABELS: Record<string, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
  'application/pdf': 'PDF',
}

export function EvidenceUpload({ urls, onChange, maxFiles = 3 }: EvidenceUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files?.length) return

    setError('')
    const file = files[0]

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPG, PNG, WebP, and PDF files are allowed.')
      return
    }

    if (file.size > MAX_SIZE) {
      setError('File must be under 5MB.')
      return
    }

    if (urls.length >= maxFiles) {
      setError(`Maximum ${maxFiles} files allowed.`)
      return
    }

    setUploading(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Sign in to attach evidence.')
      const extension = file.type === 'application/pdf' ? 'pdf' : file.type.split('/')[1]
      const path = `${user.id}/${crypto.randomUUID()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('evidence')
        .upload(path, file, { cacheControl: '3600', upsert: false })

      if (uploadError) throw uploadError

      // Evidence bucket is private - URL stored for admin access only
      onChange([...urls, path])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function removeFile(index: number) {
    onChange(urls.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-foreground">
        Evidence (optional, private - only used if brand disputes)
      </label>

      {/* Uploaded files */}
      {urls.length > 0 && (
        <div className="space-y-2">
          {urls.map((url, i) => {
            const isPdf = url.endsWith('.pdf')
            return (
              <div key={i} className="flex items-center gap-2 rounded-2xl border border-primary/10 bg-white/55 p-2 text-sm">
                {isPdf ? <FileText size={16} className="text-muted-foreground" /> : <Image size={16} className="text-muted-foreground" />}
                <span className="flex-1 truncate text-muted-foreground">{url.split('/').pop()}</span>
                <button type="button" onClick={() => removeFile(i)} className="text-muted-foreground hover:text-destructive">
                  <X size={14} />
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Upload button */}
      {urls.length < maxFiles && (
        <div>
          <input
            ref={fileRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={handleUpload}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="border-primary/15 bg-white/60"
          >
            {uploading ? (
              <><Loader2 size={14} className="mr-1 animate-spin" /> Uploading...</>
            ) : (
              <><Upload size={14} className="mr-1" /> Upload file</>
            )}
          </Button>
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
      <p className="text-xs text-muted-foreground">
        JPG, PNG, WebP, or PDF. Max 5MB per file, up to {maxFiles} files. Stored privately.
      </p>
    </div>
  )
}
