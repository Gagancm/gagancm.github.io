import { useRef, useEffect, useState } from 'react'

/* ── Scroll-triggered reveal hook ── */
function useReveal(threshold = 0.1) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const scrollRoot = el.closest('.pdetail__inner') || null
    let obs

    const rafId = requestAnimationFrame(() => {
      if (!el) return
      // Geometric check — ignores parent clip-path (which can fool IO).
      // If the element is already in the scroll root's geometric bounds,
      // reveal it immediately without waiting for IO.
      const elRect = el.getBoundingClientRect()
      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight }
      if (elRect.bottom > rootRect.top && elRect.top < rootRect.bottom) {
        el.classList.add('revealed')
        return
      }
      // Not yet in view — use IO for scroll-triggered reveal
      obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) { el.classList.add('revealed'); obs.disconnect() } },
        { threshold, root: scrollRoot }
      )
      obs.observe(el)
    })

    return () => {
      cancelAnimationFrame(rafId)
      obs?.disconnect()
    }
  }, [threshold])
  return ref
}

/* ── Image with placeholder fallback ── */
function ModImage({ src, alt, onClick, className = 'pmod__img' }) {
  const [failed, setFailed] = useState(false)
  if (failed || !src) {
    return (
      <div className="pmod__placeholder" onClick={onClick}>
        <span className="pmod__placeholder-label">Image Preview</span>
        <span className="pmod__placeholder-sub">{alt || 'Coming Soon'}</span>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt || ''}
      loading="lazy"
      className={className}
      onClick={onClick}
      onError={() => setFailed(true)}
    />
  )
}

/* ── Image Module ── */
function ImageModule({ src, alt, onClick, index }) {
  const ref = useReveal()
  return (
    <div ref={ref} className="pmod pmod--image">
      <ModImage src={src} alt={alt} onClick={() => onClick?.(index)} />
    </div>
  )
}

/* ── Full-Bleed Image Module ── */
function ImageFullModule({ src, alt, onClick, index }) {
  const ref = useReveal()
  return (
    <div ref={ref} className="pmod pmod--image-full">
      <ModImage src={src} alt={alt} onClick={() => onClick?.(index)} />
    </div>
  )
}

/* ── Image Row Module (2-3 images side by side) ── */
function ImageRowModule({ images, onClick, index }) {
  const ref = useReveal()
  return (
    <div ref={ref} className="pmod pmod--image-row">
      {images.map((img, i) => (
        <div key={i} className="pmod__row-item" style={{ transitionDelay: `${i * 0.1}s` }}>
          <ModImage src={img.src} alt={img.alt} onClick={() => onClick?.(index + i)} />
        </div>
      ))}
    </div>
  )
}

/* ── Text Module ── */
function TextModule({ heading, body }) {
  const ref = useReveal()
  return (
    <div ref={ref} className="pmod pmod--text">
      {heading && <h3 className="pmod__text-heading">{heading}</h3>}
      {body && <p className="pmod__text-body">{body}</p>}
    </div>
  )
}

/* ── Statement Module (red block, big type) ── */
function StatementModule({ text }) {
  const ref = useReveal()
  return (
    <div ref={ref} className="pmod pmod--statement">
      <p className="pmod__statement-text">{text}</p>
    </div>
  )
}

/* ── Info Grid Module (2-4 col metadata) ── */
function InfoGridModule({ items }) {
  const ref = useReveal()
  return (
    <div ref={ref} className="pmod pmod--info-grid" style={{ '--grid-cols': items.length }}>
      {items.map((item, i) => (
        <div key={i} className="pmod__info-cell">
          <span className="pmod__info-num">{String(i + 1).padStart(2, '0')}</span>
          <span className="pmod__info-label">{item.label}</span>
          <span className="pmod__info-value">{item.value}</span>
        </div>
      ))}
    </div>
  )
}

/* ── Video Module ── */
function VideoModule({ source, fileUrl, url, alt, autoplay, loop, fullWidth }) {
  const ref = useReveal()
  const vidRef = useRef(null)
  const wrapClass = `pmod pmod--video${fullWidth ? ' pmod--video-full' : ''}`

  // Autoplay on scroll into view
  useEffect(() => {
    if (!autoplay || source !== 'upload' || !vidRef.current) return
    const el = vidRef.current
    const scrollRoot = el.closest('.pdetail__inner') || null
    let io

    const rafId = requestAnimationFrame(() => {
      if (!el) return
      const elRect = el.getBoundingClientRect()
      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight }
      if (elRect.bottom > rootRect.top && elRect.top < rootRect.bottom) {
        el.play().catch(() => {})
      }
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) el.play().catch(() => {})
          else el.pause()
        },
        { threshold: 0.3, root: scrollRoot }
      )
      io.observe(el)
    })

    return () => {
      cancelAnimationFrame(rafId)
      io?.disconnect()
    }
  }, [autoplay, source])

  // YouTube/Vimeo embed
  if (source === 'youtube' || source === 'vimeo') {
    const embedUrl = source === 'youtube'
      ? url?.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')
      : url?.replace('vimeo.com/', 'player.vimeo.com/video/')
    return (
      <div ref={ref} className={wrapClass}>
        <div className="pmod__video-embed">
          <iframe
            src={embedUrl}
            title={alt || 'Video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      </div>
    )
  }

  // Direct upload
  return (
    <div ref={ref} className={wrapClass}>
      <video
        ref={vidRef}
        src={fileUrl}
        controls={!autoplay}
        muted={autoplay}
        loop={loop}
        playsInline
        preload="metadata"
        className="pmod__video-player"
      >
        {alt}
      </video>
    </div>
  )
}

/* ── Embed Module (raw iframe/embed code) ── */
function EmbedModule({ code, alt, fullWidth, aspectRatio }) {
  const ref = useReveal()
  const wrapClass = `pmod pmod--embed${fullWidth ? ' pmod--embed-full' : ''}`

  return (
    <div ref={ref} className={wrapClass}>
      {aspectRatio === 'auto' ? (
        <div className="pmod__embed-auto" dangerouslySetInnerHTML={{ __html: code }} />
      ) : (
        <div className="pmod__embed-ratio" style={{ paddingBottom: `${aspectRatio}%` }}>
          <div className="pmod__embed-inner" dangerouslySetInnerHTML={{ __html: code }} />
        </div>
      )}
    </div>
  )
}

/* ── Split Module (2-col text, e.g. challenge/solution) ── */
function SplitModule({ left, right }) {
  const ref = useReveal()
  return (
    <div ref={ref} className="pmod pmod--split">
      <div className="pmod__split-col">
        <span className="pmod__split-eyebrow">{left.heading}</span>
        <p className="pmod__split-text">{left.body}</p>
      </div>
      <div className="pmod__split-col">
        <span className="pmod__split-eyebrow">{right.heading}</span>
        <p className="pmod__split-text">{right.body}</p>
      </div>
    </div>
  )
}

/* ── Main Renderer ── */
export default function ModuleRenderer({ modules, onImageClick }) {
  // Build flat image index for lightbox navigation
  let imageIndex = 0
  const modulesWithIndex = modules.map(mod => {
    const startIndex = imageIndex
    if (mod.type === 'image' || mod.type === 'image-full') {
      imageIndex++
    } else if (mod.type === 'image-row') {
      imageIndex += mod.images.length
    }
    return { ...mod, _imageStartIndex: startIndex }
  })

  return (
    <div className="pmod__container">
      {modulesWithIndex.map((mod, i) => {
        switch (mod.type) {
          case 'image':
            return <ImageModule key={i} src={mod.src} alt={mod.alt} index={mod._imageStartIndex} onClick={onImageClick} />
          case 'image-full':
            return <ImageFullModule key={i} src={mod.src} alt={mod.alt} index={mod._imageStartIndex} onClick={onImageClick} />
          case 'image-row':
            return <ImageRowModule key={i} images={mod.images} index={mod._imageStartIndex} onClick={onImageClick} />
          case 'text':
            return <TextModule key={i} heading={mod.heading} body={mod.body} />
          case 'statement':
            return <StatementModule key={i} text={mod.text} />
          case 'info-grid':
            return <InfoGridModule key={i} items={mod.items} />
          case 'split':
            return <SplitModule key={i} left={mod.left} right={mod.right} />
          case 'video':
            return <VideoModule key={i} source={mod.source} fileUrl={mod.fileUrl} url={mod.url} alt={mod.alt} autoplay={mod.autoplay} loop={mod.loop} fullWidth={mod.fullWidth} />
          case 'embed':
            return <EmbedModule key={i} code={mod.code} alt={mod.alt} fullWidth={mod.fullWidth} aspectRatio={mod.aspectRatio} />
          default:
            return null
        }
      })}
    </div>
  )
}

/* ── Helper: extract flat image list from modules for Lightbox ── */
export function flattenImages(modules) {
  const images = []
  for (const mod of modules) {
    if (mod.type === 'image' || mod.type === 'image-full') {
      images.push({ src: mod.src, alt: mod.alt || '' })
    } else if (mod.type === 'image-row') {
      for (const img of mod.images) {
        images.push({ src: img.src, alt: img.alt || '' })
      }
    }
  }
  return images
}
