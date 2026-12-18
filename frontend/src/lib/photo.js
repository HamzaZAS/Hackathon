const types = ['image/jpeg', 'image/png', 'image/webp']

export async function preparePhoto(file) {
  if (!types.includes(file.type) || !file.size || file.size > 10 * 1024 * 1024) {
    throw new Error('bad_file')
  }
  const url = URL.createObjectURL(file)
  try {
    const photo = new Image()
    photo.src = url
    await photo.decode()
    const scale = Math.min(1, 1024 / Math.max(photo.naturalWidth, photo.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(photo.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(photo.naturalHeight * scale))
    const context = canvas.getContext('2d', { alpha: false })
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(photo, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88))
    if (!blob) throw new Error('bad_file')
    return blob
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function diagnose(photo, language) {
  const body = new FormData()
  body.append('image', photo, 'crop.jpg')
  body.append('language', language)
  let response
  try {
    response = await fetch((import.meta.env.VITE_API_URL || '') + '/api/diagnose', {
      method: 'POST', body, signal: AbortSignal.timeout(48000),
    })
  } catch (error) {
    throw new Error(error.name === 'TimeoutError' ? 'timeout' : 'network')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    const failure = new Error(data?.error || 'ai_error')
    failure.tips = Array.isArray(data?.tips) ? data.tips : []
    throw failure
  }
  return data
}