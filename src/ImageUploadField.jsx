import { useState } from 'react'

const maximumImageSize = 5 * 1024 * 1024
const supportedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

export default function ImageUploadField({ t, value, onChange }) {
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const file = event.target.files?.[0]
    setError('')
    if (!file) return
    if (!supportedImageTypes.has(file.type) || file.size > maximumImageSize) {
      event.target.value = ''
      onChange('')
      setError(t('Choose JPG, PNG, or WebP under 5 MB.'))
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setError(t('Could not read the selected image.'))
        return
      }
      onChange(reader.result)
    }
    reader.onerror = () => setError(t('Could not read the selected image.'))
    reader.readAsDataURL(file)
  }

  return (
    <div className="image-upload-field">
      <label>{t('Choose image from device')}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleChange} /></label>
      {value && (
        <div className="image-upload-preview">
          <img src={value} alt={t('Selected product image preview')} />
          <button type="button" onClick={() => { onChange(''); setError('') }}>{t('Remove image')}</button>
        </div>
      )}
      {error && <small role="alert">{error}</small>}
    </div>
  )
}
