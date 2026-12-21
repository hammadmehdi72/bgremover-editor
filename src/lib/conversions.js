import { supabase, CONVERSIONS_BUCKET, CONVERSIONS_TABLE } from './supabase'

// Photos are private. The History page gets links that stop working after this long.
const SIGNED_URL_SECONDS = 60 * 60

function extensionFromType(type) {
  if (type === 'image/png') return 'png'
  if (type === 'image/webp') return 'webp'
  if (type === 'image/jpeg') return 'jpg'
  return 'png'
}

export async function saveConversion({ userId, originalFile, processedBlob }) {
  const timestamp = Date.now()
  const originalExt = extensionFromType(originalFile.type)
  const originalPath = `${userId}/${timestamp}-original.${originalExt}`
  const processedPath = `${userId}/${timestamp}-processed.png`

  const { error: originalError } = await supabase.storage
    .from(CONVERSIONS_BUCKET)
    .upload(originalPath, originalFile, { contentType: originalFile.type })
  if (originalError) throw originalError

  const { error: processedError } = await supabase.storage
    .from(CONVERSIONS_BUCKET)
    .upload(processedPath, processedBlob, { contentType: 'image/png' })
  if (processedError) throw processedError

  const { data, error: insertError } = await supabase
    .from(CONVERSIONS_TABLE)
    .insert({
      user_id: userId,
      original_path: originalPath,
      processed_path: processedPath,
    })
    .select()
    .single()

  if (insertError) throw insertError
  return data
}

export async function listConversions(userId) {
  const { data, error } = await supabase
    .from(CONVERSIONS_TABLE)
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  if (data.length === 0) return data

  const { data: links, error: linkError } = await supabase.storage
    .from(CONVERSIONS_BUCKET)
    .createSignedUrls(
      data.flatMap((c) => [c.original_path, c.processed_path]),
      SIGNED_URL_SECONDS
    )
  if (linkError) throw linkError

  const urlByPath = new Map(links.map((link) => [link.path, link.signedUrl]))
  return data.map((c) => ({
    ...c,
    original_url: urlByPath.get(c.original_path),
    processed_url: urlByPath.get(c.processed_path),
  }))
}

export async function deleteConversion(conversion) {
  const { error: storageError } = await supabase.storage
    .from(CONVERSIONS_BUCKET)
    .remove([conversion.original_path, conversion.processed_path])
  if (storageError) throw storageError

  const { error: deleteError } = await supabase
    .from(CONVERSIONS_TABLE)
    .delete()
    .eq('id', conversion.id)
  if (deleteError) throw deleteError
}
