import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const client = createClient({
  // TODO: Replace with your Sanity project ID
  // Create at sanity.io/manage or run `npx sanity init` in the studio/ folder
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || 'YOUR_PROJECT_ID',
  dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
  apiVersion: '2026-03-29',
  useCdn: false,  // CDN can serve stale data after publish — always fetch fresh
})

// ─── Two-tier cache: in-memory (instant) + sessionStorage (survives reload) ──
const memCache = new Map()
const CACHE_TTL = 60 * 1000  // 1 minute — short enough to pick up recent publishes
const STORAGE_PREFIX = 'sanity_'

function getFromStorage(key) {
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + key)
    if (!raw) return null
    const entry = JSON.parse(raw)
    if (Date.now() - entry.ts < CACHE_TTL) return entry.data
    sessionStorage.removeItem(STORAGE_PREFIX + key)
  } catch { /* ignore */ }
  return null
}

function setToStorage(key, data) {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify({ data, ts: Date.now() }))
  } catch { /* quota exceeded — ignore */ }
}

/**
 * Cached Sanity fetch — checks memory first, then sessionStorage, then network.
 * Memory cache = instant (same navigation session).
 * SessionStorage = survives page reload within same tab.
 */
export function cachedFetch(query, params) {
  const key = JSON.stringify({ query, params })

  // Tier 1: in-memory
  const memEntry = memCache.get(key)
  if (memEntry && Date.now() - memEntry.ts < CACHE_TTL) {
    return Promise.resolve(memEntry.data)
  }

  // Tier 2: sessionStorage (survives reload)
  const stored = getFromStorage(key)
  if (stored) {
    memCache.set(key, { data: stored, ts: Date.now() })
    return Promise.resolve(stored)
  }

  // Tier 3: network
  return client.fetch(query, params).then((data) => {
    const now = Date.now()
    memCache.set(key, { data, ts: now })
    setToStorage(key, data)
    return data
  })
}

/** Synchronous cache lookup — returns data instantly or null */
export function getCached(query, params) {
  const key = JSON.stringify({ query, params })
  const memEntry = memCache.get(key)
  if (memEntry && Date.now() - memEntry.ts < CACHE_TTL) return memEntry.data
  const stored = getFromStorage(key)
  if (stored) {
    memCache.set(key, { data: stored, ts: Date.now() })
    return stored
  }
  return null
}

// Image URL builder — generates CDN URLs with transforms
const builder = imageUrlBuilder(client)

/**
 * Build an image URL from a Sanity image reference.
 * Usage: urlFor(project.cover).width(800).format('webp').url()
 */
export const urlFor = (source) => {
  if (!source) return null
  return builder.image(source)
}

// ─── GROQ Queries ──────────────────────────────────────────

/** Fetch all categories sorted by order */
export const QUERY_CATEGORIES = `
  *[_type == "category"] | order(order asc) {
    _id,
    id,
    num,
    title,
    eyebrow,
    subtitle,
    filters,
    dateRange,
    order,
    "count": count(*[_type == "project" && references(^._id)])
  }
`

/** Fetch all projects in a category (for grid page) */
export const queryProjectsByCategory = (categoryId) => `
  *[_type == "project" && (category->id == "${categoryId}" || count(categories[_ref in *[_type == "category" && id == "${categoryId}"]._id]) > 0)] | order(order asc) {
    _id,
    num,
    title,
    "slug": slug.current,
    subcategory,
    year,
    tags,
    desc,
    role,
    duration,
    client,
    behance,
    github,
    live,
    projectType,
    cover,
    order
  }
`

/** Fetch a single project by slug (for detail page — includes modules + gallery) */
export const queryProjectBySlug = (slug) => `
  *[_type == "project" && slug.current == "${slug}"][0] {
    _id,
    num,
    title,
    "slug": slug.current,
    "categoryId": category->id,
    "categoryIds": categories[]->id,
    subcategory,
    year,
    tags,
    desc,
    role,
    duration,
    client,
    behance,
    github,
    live,
    projectType,
    cover,

    // Design project modules
    modules[] {
      _type,
      _key,
      // moduleImage / moduleImageFull
      image,
      alt,
      // moduleImageRow
      images[] {
        asset,
        alt,
        hotspot,
        crop
      },
      // moduleText
      heading,
      body,
      // moduleStatement
      text,
      // moduleInfoGrid
      items[] { label, value },
      // moduleSplit
      leftHeading,
      leftBody,
      rightHeading,
      rightBody,
      // moduleVideo
      source,
      "fileUrl": file.asset->url,
      url,
      autoplay,
      loop,
      fullWidth,
      // moduleEmbed
      code,
      aspectRatio
    },

    // Gallery images (Other/photos)
    gallery[] {
      asset,
      alt,
      sizeHint,
      caption,
      hotspot,
      crop
    }
  }
`

/** Fetch a category by its string ID */
export const queryCategoryById = (categoryId) => `
  *[_type == "category" && id == "${categoryId}"][0] {
    _id,
    id,
    num,
    title,
    eyebrow,
    subtitle,
    filters,
    dateRange,
    "count": count(*[_type == "project" && references(^._id)])
  }
`

/** Fetch site settings singleton */
export const QUERY_SITE_SETTINGS = `
  *[_type == "siteSettings"][0] {
    name,
    title,
    bio,
    email,
    behance,
    github,
    linkedin,
    dribbble,
    instagram,
    siteUrl,
    ogImage,
    metaDescription
  }
`
