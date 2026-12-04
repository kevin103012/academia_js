const AVATAR_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_AVATAR_PICK_BYTES = 8 * 1024 * 1024
const MAX_AVATAR_DATA_URL_LENGTH = 350_000
const AVATAR_DIMENSION = 256

export const acceptAvatarImages = AVATAR_MIME_TYPES.join(',')

/** Validates stored or fetched avatar URLs before binding to img[src]. */
export function safeAvatarUrl(url?: string | null): string | undefined {
  if (typeof url !== 'string') return undefined
  const trimmed = url.trim()
  if (!trimmed || trimmed.length > MAX_AVATAR_DATA_URL_LENGTH) return undefined
  if (/^https:\/\/[^\s"'<>]+$/i.test(trimmed)) return trimmed
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return trimmed
  return undefined
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('No se pudo procesar la imagen de perfil.'))
    reader.readAsDataURL(blob)
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality))
}

/** Validates, center-crops to 256x256, and compresses a user profile avatar into a base64 data URL. */
export async function prepareAvatarImage(file: File): Promise<string> {
  if (!AVATAR_MIME_TYPES.includes(file.type)) {
    throw new Error('Formato no compatible. Usa una imagen PNG, JPG o WebP.')
  }
  if (file.size > MAX_AVATAR_PICK_BYTES) {
    throw new Error('La imagen supera el límite de 8 MB. Elige un archivo más ligero.')
  }

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(`No pudimos leer la imagen «${file.name}».`)
  }

  try {
    const side = Math.min(bitmap.width, bitmap.height)
    const sx = Math.floor((bitmap.width - side) / 2)
    const sy = Math.floor((bitmap.height - side) / 2)
    const canvas = document.createElement('canvas')
    canvas.width = AVATAR_DIMENSION
    canvas.height = AVATAR_DIMENSION
    const context = canvas.getContext('2d')
    if (!context) throw new Error('El navegador no pudo preparar el lienzo de recorte.')

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, AVATAR_DIMENSION, AVATAR_DIMENSION)
    context.drawImage(bitmap, sx, sy, side, side, 0, 0, AVATAR_DIMENSION, AVATAR_DIMENSION)

    const blob =
      (await canvasToBlob(canvas, 'image/webp', 0.85)) ??
      (await canvasToBlob(canvas, 'image/jpeg', 0.85))
    if (!blob) throw new Error('No se pudo comprimir la foto de perfil.')

    const dataUrl = await readBlobAsDataUrl(blob)
    if (dataUrl.length > MAX_AVATAR_DATA_URL_LENGTH) {
      throw new Error('La foto procesada sigue siendo demasiado grande. Prueba con otra imagen.')
    }
    return dataUrl
  } finally {
    bitmap.close()
  }
}
