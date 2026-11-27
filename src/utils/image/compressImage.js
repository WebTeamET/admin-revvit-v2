const MAX_WIDTH_HEIGHT = 1920
const COMPRESSION_QUALITY = 0.8

export const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    if (file.type === 'video/mp4') return resolve(file) // Don't compress video

    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target.result
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > MAX_WIDTH_HEIGHT) {
            height *= MAX_WIDTH_HEIGHT / width
            width = MAX_WIDTH_HEIGHT
          }
        } else {
          if (height > MAX_WIDTH_HEIGHT) {
            width *= MAX_WIDTH_HEIGHT / height
            height = MAX_WIDTH_HEIGHT
          }
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)

        canvas.toBlob(
          (blob) => {
            // toBlob can yield null (e.g. canvas allocation failure)
            if (!blob) return reject(new Error('Image compression failed'))
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            })
            resolve(compressedFile)
          },
          'image/jpeg',
          COMPRESSION_QUALITY,
        )
      }
      img.onerror = () => reject(new Error('Image could not be decoded'))
    }
    reader.onerror = () => reject(new Error('Image could not be read'))
  })
}
