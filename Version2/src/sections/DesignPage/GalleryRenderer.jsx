import { useRef, useEffect } from 'react'

/* ── Scroll-reveal hook (same as ModuleRenderer) ──────────── */
function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('revealed')
          io.unobserve(el)
        }
      },
      { threshold: 0.08 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

/* ── Single gallery item ──────────────────────────────────── */
function GalleryItem({ image, index, onClick }) {
  const ref = useReveal()
  const sizeClass = image.sizeHint && image.sizeHint !== 'auto'
    ? `pgallery__item--${image.sizeHint}`
    : ''

  return (
    <div
      ref={ref}
      className={`pgallery__item ${sizeClass}`}
      style={{ '--reveal-delay': `${index * 0.08}s` }}
      onClick={() => onClick?.(index)}
    >
      <img
        src={image.src}
        alt={image.alt || ''}
        loading="lazy"
        draggable={false}
      />
      {image.caption && (
        <span className="pgallery__caption">{image.caption}</span>
      )}
    </div>
  )
}

/* ── Gallery grid renderer ────────────────────────────────── */
export default function GalleryRenderer({ images, onImageClick }) {
  if (!images || images.length === 0) return null

  return (
    <div className="pgallery">
      {images.map((img, i) => (
        <GalleryItem
          key={i}
          image={img}
          index={i}
          onClick={onImageClick}
        />
      ))}
    </div>
  )
}
