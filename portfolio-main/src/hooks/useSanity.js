import { useEffect, useState, useCallback, useRef } from 'react'
import {
  cachedFetch,
  getCached,
  urlFor,
  QUERY_CATEGORIES,
  queryProjectsByCategory,
  queryProjectBySlug,
  queryCategoryById,
} from '../lib/sanity'

/**
 * Normalize Sanity module _type to match existing ModuleRenderer types.
 * 'moduleImage' → 'image', 'moduleImageFull' → 'image-full', etc.
 */
function normalizeModuleType(sanityType) {
  const map = {
    moduleImage: 'image',
    moduleImageFull: 'image-full',
    moduleImageRow: 'image-row',
    moduleText: 'text',
    moduleStatement: 'statement',
    moduleInfoGrid: 'info-grid',
    moduleSplit: 'split',
    moduleVideo: 'video',
    moduleEmbed: 'embed',
  }
  return map[sanityType] || sanityType
}

/**
 * Transform Sanity module data → shape expected by ModuleRenderer.
 * Converts image references to CDN URLs.
 */
function normalizeModule(mod) {
  if (!mod) return null
  const type = normalizeModuleType(mod._type)

  switch (type) {
    case 'image':
    case 'image-full':
      return {
        type,
        src: mod.image ? urlFor(mod.image).width(1400).format('webp').url() : null,
        srcFull: mod.image ? urlFor(mod.image).width(2800).format('webp').url() : null,
        alt: mod.alt || '',
      }

    case 'image-row':
      return {
        type,
        images: (mod.images || []).map((img) => ({
          src: img ? urlFor(img).width(800).format('webp').url() : null,
          srcFull: img ? urlFor(img).width(2800).format('webp').url() : null,
          alt: img.alt || '',
        })),
      }

    case 'text':
      return { type, heading: mod.heading, body: mod.body }

    case 'statement':
      return { type, text: mod.text }

    case 'info-grid':
      return { type, items: mod.items || [] }

    case 'split':
      return {
        type,
        left: { heading: mod.leftHeading, body: mod.leftBody },
        right: { heading: mod.rightHeading, body: mod.rightBody },
      }

    case 'video':
      return {
        type,
        source: mod.source,
        fileUrl: mod.fileUrl || null,
        url: mod.url || null,
        alt: mod.alt || '',
        autoplay: mod.autoplay || false,
        loop: mod.loop || false,
        fullWidth: mod.fullWidth || false,
      }

    case 'embed':
      return {
        type,
        code: mod.code || '',
        alt: mod.alt || '',
        fullWidth: mod.fullWidth || false,
        aspectRatio: mod.aspectRatio || '56.25',
      }

    default:
      return { type, ...mod }
  }
}

/**
 * Transform Sanity project data → shape expected by existing components.
 */
function normalizeProject(proj) {
  if (!proj) return null
  return {
    ...proj,
    // Cover as URL string
    coverUrl: proj.cover ? urlFor(proj.cover).width(800).height(450).fit('crop').format('webp').url() : null,
    coverOg: proj.cover ? urlFor(proj.cover).width(1200).height(630).format('jpg').url() : null,
    // Normalize modules for ModuleRenderer
    modules: proj.modules?.map(normalizeModule).filter(Boolean) || null,
    // Normalize gallery images
    gallery: proj.gallery?.map((img) => ({
      src: img ? urlFor(img).width(800).format('webp').url() : null,
      srcFull: img ? urlFor(img).width(2800).format('webp').url() : null,
      alt: img.alt || '',
      sizeHint: img.sizeHint || 'auto',
      caption: img.caption || '',
    })) || null,
  }
}

// ─── Hooks ─────────────────────────────────────────────────

/**
 * Fetch all categories with project counts.
 */
export function useCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    cachedFetch(QUERY_CATEGORIES)
      .then((data) => { if (!cancelled) setCategories(data) })
      .catch((err) => { if (!cancelled) setError(err) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return { categories, loading, error }
}

/**
 * Fetch a single category by string ID.
 */
export function useCategory(categoryId) {
  const [category, setCategory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!categoryId) { setLoading(false); return }
    let cancelled = false
    setLoading(true)
    cachedFetch(queryCategoryById(categoryId))
      .then((data) => { if (!cancelled) setCategory(data) })
      .catch((err) => { if (!cancelled) setError(err) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [categoryId])

  return { category, loading, error }
}

/**
 * Fetch all projects in a category (grid view).
 */
export function useProjects(categoryId) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!categoryId) { setLoading(false); return }
    let cancelled = false
    setLoading(true)
    cachedFetch(queryProjectsByCategory(categoryId))
      .then((data) => { if (!cancelled) setProjects(data.map(normalizeProject)) })
      .catch((err) => { if (!cancelled) setError(err) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [categoryId])

  return { projects, loading, error }
}

/**
 * Fetch a single project by slug (detail view with modules/gallery).
 */
export function useProject(slug) {
  // Try synchronous cache first — no flash on revisit
  const initial = slug ? getCached(queryProjectBySlug(slug)) : null
  const [project, setProject] = useState(initial ? normalizeProject(initial) : null)
  const [loading, setLoading] = useState(!initial)
  const [error, setError] = useState(null)
  const prevSlug = useRef(slug)

  useEffect(() => {
    if (!slug) {
      setLoading(false)
      prevSlug.current = null  // Reset so revisiting the same slug is detected as a change
      return
    }

    // Sync cache check on slug change — instant if available
    if (slug !== prevSlug.current) {
      const cached = getCached(queryProjectBySlug(slug))
      if (cached) {
        setProject(normalizeProject(cached))
        setLoading(false)
      } else {
        setLoading(true)
      }
      prevSlug.current = slug
    }

    let cancelled = false
    setError(null)
    cachedFetch(queryProjectBySlug(slug))
      .then((data) => {
        if (cancelled) return
        setProject(normalizeProject(data))
      })
      .catch((err) => { if (!cancelled) setError(err) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [slug])

  return { project, loading, error }
}

/**
 * Imperative fetch (for prefetching — warms the cache).
 */
export async function prefetchCategory(categoryId) {
  await Promise.all([
    cachedFetch(queryCategoryById(categoryId)),
    cachedFetch(queryProjectsByCategory(categoryId)),
  ])
}
