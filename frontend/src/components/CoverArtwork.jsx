import { useEffect, useState } from 'react'

export default function CoverArtwork({ title, artist, variant, imageUrl, compact = false, priority = false }) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [imageUrl])

  return (
    <div
      className={`cover-art cover-art--${variant}${compact ? ' cover-art--compact' : ''}${imageUrl && !imageFailed ? ' has-image' : ''}`}
      role="img"
      aria-label={`${title} artwork${artist ? ` by ${artist}` : ''}`}
    >
      {imageUrl && !imageFailed && (
        <img
          className="cover-image"
          src={imageUrl}
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      )}
      <span className="cover-imprint" aria-hidden="true">LNC · ARCHIVE PRESS</span>
      <span className="cover-orbit" aria-hidden="true"><span /></span>
      {!compact && (
        <span className="cover-copy" aria-hidden="true">
          <span>{title}</span>
          {artist && <small>{artist}</small>}
        </span>
      )}
    </div>
  )
}
