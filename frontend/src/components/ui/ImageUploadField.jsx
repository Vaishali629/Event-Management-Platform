import { useEffect, useState } from 'react'
import { getMediaUrl } from '../../api'

export default function ImageUploadField({ label, file, currentImage, required, onChange }) {
  const [preview, setPreview] = useState('')

  useEffect(() => {
    if (!file) {
      setPreview('')
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const imageUrl = preview || (currentImage ? getMediaUrl(currentImage) : '')

  return (
    <label className="image-upload-field">
      <span>{label}{required ? ' *' : ''}</span>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        required={required}
        onChange={(event) => onChange(event.target.files?.[0] || null)}
      />
      {imageUrl && <img className="image-upload-preview" src={imageUrl} alt={`${label} preview`} />}
      <small>PNG, JPEG or WebP · maximum 5 MB</small>
    </label>
  )
}
