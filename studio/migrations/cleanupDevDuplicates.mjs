/**
 * Cleanup: remove duplicate-slug docs in development category + renumber.
 *
 * Strategy (user decision):
 *   - For each slug with multiple docs, keep the NEW one created today,
 *     delete the OLD one (even if it had a cover image).
 *   - Extras the user said are theirs (SharedLM, Soros Advisor, Peekable,
 *     RoboSight, Cloud Web Application, HCP Review) stay but move to bottom.
 *
 * Final order:
 *    1  Arcis
 *    2  Arcis Dashboard
 *    3  Responza
 *    4  FlowSight        (slug: flowsight-app)
 *    5  Finsync
 *    6  AlphaEarth Insurance
 *    7  Paperstack
 *    8  Soros Chatbot
 *    9  Arcis Academy
 *   10  Well Known Bots
 *   11+ existing extras
 *
 * Usage:
 *   cd studio
 *   node migrations/cleanupDevDuplicates.mjs
 */

import { createClient } from '@sanity/client'
import { config } from 'dotenv'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
config({ path: resolve(__dirname, '..', '.env') })

const client = createClient({
  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  apiVersion: '2026-03-29',
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
})

// Final desired display order, top to bottom.
const FINAL_ORDER_SLUGS = [
  // Top: arcis flagship
  'arcis',
  'arcis-dashboard',
  // Public showcased
  'responza',
  'flowsight-app',
  'finsync',
  'alphaearth-insurance',
  'soros-chatbot',
  // User-promoted extras (moved up per request)
  'sharedlm',
  'robosight',
  'cloud-web-application',
  'paperstack',
  // Bottom: other arcis ecosystem
  'arcis-academy',
  'well-known-bots',
  // Remaining extras at very bottom
  'peekable',
  'hcp-review-and-booking-system',
]

// Slugs to fully retire (any doc with these slugs gets deleted)
const SLUGS_TO_DELETE = new Set([
  'flowsight',       // retired in favor of flowsight-app
  'soros-advisor',   // same project as soros-chatbot per user
])

// Among duplicate-slug docs, which _id to KEEP (per user's choice: keep new)
const KEEP_ID_FOR_SLUG = {
  'arcis': 'project-arcis',
  'paperstack': 'project-paperstack',
  'finsync': 'project-finsync',
  'alphaearth-insurance': 'project-alphaearth-insurance',
}

async function migrate() {
  console.log('Fetching current dev projects...\n')

  const all = await client.fetch(
    `*[_type == "project" && projectType == "development"]{
      _id,
      title,
      "slug": slug.current,
      order,
      num
    } | order(order asc, _createdAt asc)`
  )
  console.log(`Found ${all.length} dev project docs.\n`)

  // Group docs by slug to find duplicates
  const bySlug = {}
  for (const doc of all) {
    if (!bySlug[doc.slug]) bySlug[doc.slug] = []
    bySlug[doc.slug].push(doc)
  }

  // ─── 1. Delete duplicates + retired slugs ─────────────────
  console.log('STEP 1: Deleting duplicates + retired slugs\n')
  const toDelete = []

  for (const [slug, docs] of Object.entries(bySlug)) {
    if (SLUGS_TO_DELETE.has(slug)) {
      docs.forEach((d) => toDelete.push(d))
      console.log(`  slug "${slug}" → retiring, delete all ${docs.length}`)
      continue
    }
    if (docs.length < 2) continue
    const keepId = KEEP_ID_FOR_SLUG[slug]
    if (keepId === undefined) {
      console.log(`  slug "${slug}" → WARNING: ${docs.length} dupes, no keep rule, skipping`)
      continue
    }
    for (const d of docs) {
      if (d._id === keepId) {
        console.log(`  slug "${slug}" → keep ${d._id} (${d.title})`)
      } else {
        toDelete.push(d)
        console.log(`  slug "${slug}" → delete ${d._id} (${d.title})`)
      }
    }
  }

  if (toDelete.length === 0) {
    console.log('  (no duplicates to delete)')
  } else {
    console.log(`\n  Deleting ${toDelete.length} doc(s)...`)
    for (const d of toDelete) {
      await client.delete(d._id)
      console.log(`    x ${d._id}`)
    }
  }

  // ─── 2. Renumber remaining docs ───────────────────────────
  console.log('\nSTEP 2: Renumbering remaining docs\n')

  const remaining = await client.fetch(
    `*[_type == "project" && projectType == "development"]{ _id, title, "slug": slug.current }`
  )

  // Map slug → _id
  const slugToId = {}
  for (const d of remaining) {
    slugToId[d.slug] = d._id
  }

  // Apply ordering from FINAL_ORDER_SLUGS, anything not in the list goes after
  const orderedSlugs = []
  for (const slug of FINAL_ORDER_SLUGS) {
    if (slugToId[slug]) orderedSlugs.push(slug)
  }
  for (const d of remaining) {
    if (!orderedSlugs.includes(d.slug)) orderedSlugs.push(d.slug)
  }

  for (let i = 0; i < orderedSlugs.length; i++) {
    const slug = orderedSlugs[i]
    const id = slugToId[slug]
    const order = i + 1
    const num = String(order).padStart(2, '0')
    await client.patch(id).set({ order, num }).commit()
    const title = remaining.find((d) => d._id === id)?.title || slug
    console.log(`  ${num} ${title}`)
  }

  console.log('\nDone.')
}

migrate().catch((err) => {
  console.error('Failed:', err.message)
  process.exit(1)
})
