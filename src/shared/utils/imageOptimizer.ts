const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
])

const imageType = (file: File): string | null => {
  if (IMAGE_TYPES.has(file.type)) return file.type
  const extension = file.name.toLowerCase().split('.').pop() ?? ''
  if (extension === 'png') return 'image/png'
  if (extension === 'webp') return 'image/webp'
  if (extension === 'jpg' || extension === 'jpeg') return 'image/jpeg'
  return null
}

const isSvg = (file: File) =>
  file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')

const isPdf = (file: File) =>
  file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')

const rename = (name: string, extension: string) => {
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  return `${base}.${extension}`
}

const decode = async (
  file: File,
): Promise<ImageBitmap | HTMLImageElement> => {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, {
        imageOrientation: 'from-image',
      })
    } catch {
      // Fallback para navegadores que no aceptan la opción.
    }
  }

  const url = URL.createObjectURL(file)
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('No se pudo leer la imagen'))
      image.src = url
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

const imageSize = (source: ImageBitmap | HTMLImageElement) => {
  if (source instanceof HTMLImageElement) {
    return {
      width: source.naturalWidth || source.width,
      height: source.naturalHeight || source.height,
    }
  }
  return { width: source.width, height: source.height }
}

const toBlob = (
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality))

const optimize = async (
  file: File,
  options: {
    maxSize: number
    type: 'image/jpeg' | 'image/png'
    quality: number
    skipBelowBytes: number
  },
): Promise<File> => {
  if (
    isSvg(file) ||
    isPdf(file) ||
    !imageType(file) ||
    file.size <= options.skipBelowBytes
  ) {
    return file
  }

  let source: ImageBitmap | HTMLImageElement
  try {
    source = await decode(file)
  } catch {
    return file
  }

  try {
    const { width, height } = imageSize(source)
    if (width <= 0 || height <= 0) return file

    const scale = Math.min(1, options.maxSize / Math.max(width, height))
    const targetWidth = Math.max(1, Math.round(width * scale))
    const targetHeight = Math.max(1, Math.round(height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = targetWidth
    canvas.height = targetHeight
    const context = canvas.getContext('2d')
    if (!context) return file

    if (options.type === 'image/jpeg') {
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, targetWidth, targetHeight)
    }
    context.drawImage(source, 0, 0, targetWidth, targetHeight)

    const blob = await toBlob(canvas, options.type, options.quality)
    if (!blob || blob.size >= file.size) return file

    const extension = options.type === 'image/png' ? 'png' : 'jpg'
    return new File([blob], rename(file.name, extension), {
      type: options.type,
      lastModified: Date.now(),
    })
  } finally {
    if ('close' in source) source.close()
  }
}

export const optimizeLogo = (file: File): Promise<File> =>
  optimize(file, {
    maxSize: 1024,
    type:
      imageType(file) === 'image/png' || imageType(file) === 'image/webp'
        ? 'image/png'
        : 'image/jpeg',
    quality: 0.9,
    skipBelowBytes: 200 * 1024,
  })

export const optimizeVoucher = (file: File): Promise<File> =>
  optimize(file, {
    maxSize: 2000,
    type: 'image/jpeg',
    quality: 0.85,
    skipBelowBytes: 300 * 1024,
  })
