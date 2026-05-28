/**
 * Set clean filter-matching subcategories on every development project.
 * Dev category filters: ['All', 'Full-Stack', 'Front-End', 'Cloud & DevOps']
 *
 * Every project gets at least one matching subcategory so all 3 filter tabs
 * show results.
 *
 * Usage:
 *   cd studio
 *   node migrations/fixDevSubcategories.mjs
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

// Map slug → subcategory array (each value MUST be in the dev filter list)
const SUBCATEGORY_BY_SLUG = {
  'arcis':                          ['Full-Stack', 'Cloud & DevOps'],
  'arcis-dashboard':                ['Full-Stack', 'Cloud & DevOps'],
  'responza':                       ['Full-Stack'],
  'flowsight-app':                  ['Full-Stack'],
  'finsync':                        ['Full-Stack', 'Front-End'],
  'alphaearth-insurance':           ['Full-Stack', 'Front-End'],
  'soros-chatbot':                  ['Full-Stack'],
  'sharedlm':                       ['Full-Stack', 'Front-End'],
  'robosight':                      ['Full-Stack', 'Front-End'],
  'cloud-web-application':          ['Full-Stack', 'Cloud & DevOps'],
  'paperstack':                     ['Front-End'],
  'arcis-academy':                  ['Front-End'],
  'well-known-bots':                ['Full-Stack', 'Cloud & DevOps'],
  'peekable':                       ['Front-End'],
  'hcp-review-and-booking-system':  ['Full-Stack'],
}

async function migrate() {
  console.log('Fixing dev project subcategories...\n')

  const all = await client.fetch(
    `*[_type == "project" && projectType == "development"]{_id, title, "slug": slug.current}`
  )

  for (const doc of all) {
    const subcategory = SUBCATEGORY_BY_SLUG[doc.slug]
    if (!subcategory) {
      console.log(`  ? ${doc.slug} (${doc.title}) - no mapping, skipping`)
      continue
    }
    await client.patch(doc._id).set({ subcategory }).commit()
    console.log(`  ${doc.title.padEnd(34)} ${subcategory.join(', ')}`)
  }

  console.log('\nDone.')
}

migrate().catch((err) => {
  console.error('Failed:', err.message)
  process.exit(1)
})
