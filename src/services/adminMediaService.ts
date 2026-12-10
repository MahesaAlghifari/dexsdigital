import { hasSupabase, supabase } from '@/lib/supabase'
import type { AdminMediaFolder, AdminMediaItem } from '@/types'

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const PUBLIC_MEDIA_PREFIX = '/storage/v1/object/public/media/'
export const MEDIA_FOLDERS: AdminMediaFolder[] = ['projects', 'insights', 'pages']

function getMediaClient() {
  if (!hasSupabase() || !supabase) {
    throw new Error('Supabase is not configured.')
  }
  return supabase
}

function sanitizeFilename(filename: string): string {
  const dotIndex = filename.lastIndexOf('.')
  const rawBase = dotIndex > 0 ? filename.slice(0, dotIndex) : filename
  const rawExt = dotIndex > 0 ? filename.slice(dotIndex + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : 'bin'
  const cleanBase = rawBase
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 48)
  return `${cleanBase || 'image'}.${rawExt || 'bin'}`
}

export async function uploadMediaImage(file: File, folder: AdminMediaFolder): Promise<string> {
  const client = getMediaClient()
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Only JPEG, PNG, WebP, or AVIF images are allowed.')
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image size must not exceed 5 MB.')
  }

  const path = `${folder}/${Date.now()}-${sanitizeFilename(file.name)}`
  const { error } = await client.storage.from('media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  })

  if (error) {
    throw new Error(error.message)
  }

  const { data } = client.storage.from('media').getPublicUrl(path)
  return data.publicUrl
}

export async function listMediaFiles(): Promise<AdminMediaItem[]> {
  const client = getMediaClient()

  const folderResults = await Promise.all(
    MEDIA_FOLDERS.map(async (folder) => {
      const { data, error } = await client.storage
        .from('media')
        .list(folder, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })

      if (error) {
        throw new Error(error.message)
      }

      return (data ?? [])
        .filter((item) => item.name && item.name !== '.emptyFolderPlaceholder' && item.id !== null)
        .map((item): AdminMediaItem => {
          const path = `${folder}/${item.name}`
          const { data: pub } = client.storage.from('media').getPublicUrl(path)
          const meta = (item.metadata ?? null) as { size?: number } | null
          return {
            name: item.name,
            path,
            folder,
            publicUrl: pub.publicUrl,
            sizeBytes: typeof meta?.size === 'number' ? meta.size : 0,
            createdAt: item.created_at ?? item.updated_at ?? '',
          }
        })
    }),
  )

  return folderResults.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function deleteMediaByPath(path: string): Promise<void> {
  const client = getMediaClient()
  const { data, error } = await client.storage.from('media').remove([path])
  if (error) {
    throw new Error(error.message)
  }
  if (!data || data.length === 0) {
    throw new Error('File tidak dapat dihapus dari Storage. Pastikan akun memiliki izin kelola media dan file masih ada.')
  }
}

export async function deleteMediaByUrl(url: string): Promise<void> {
  if (!hasSupabase() || !supabase) return
  const idx = url.indexOf(PUBLIC_MEDIA_PREFIX)
  if (idx === -1) return
  const objectPath = decodeURIComponent(url.slice(idx + PUBLIC_MEDIA_PREFIX.length).split('?')[0])
  if (!objectPath) return
  try {
    await supabase.storage.from('media').remove([objectPath])
  } catch {
    // Best-effort cleanup only
  }
}
