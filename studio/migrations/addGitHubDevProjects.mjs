/**
 * Migration: add curated GitHub repos as development projects + reorder existing.
 *
 * Order plan:
 *   1-2   Arcis (flagship) + Arcis Dashboard
 *   3-8   Other public showcased projects
 *   9-10  Other arcis ecosystem repos
 *   11+   Existing dev projects (Portfolio + closed-source work)
 *
 * Idempotent: uses createIfNotExists for new docs, patch().set() for existing.
 *
 * Usage:
 *   cd studio
 *   node migrations/addGitHubDevProjects.mjs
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

// ─── NEW PROJECTS (in display order) ───────────────────────────────────
const newDevProjects = [
  // ── TOP: arcis flagship ──
  {
    slug: 'arcis',
    title: 'Arcis',
    subcategory: ['Full-Stack', 'Security'],
    tags: ['TypeScript', 'Node.js', 'Python', 'Go', 'Security Middleware', 'Open Source'],
    year: '2026',
    desc: 'In-app security middleware for Node.js, Python, and Go. 20+ attack vectors blocked. One install, three languages, MIT licensed.',
    role: 'Creator & Maintainer',
    duration: 'Ongoing',
    client: 'Open Source',
    github: 'https://github.com/Gagancm/arcis',
    live: 'https://gagancm.github.io/arcis/',
  },
  {
    slug: 'arcis-dashboard',
    title: 'Arcis Dashboard',
    subcategory: ['Full-Stack'],
    tags: ['React 19', 'TanStack Router', 'Tailwind v4', 'Fastify 5', 'SQLite'],
    year: '2026',
    desc: 'Internal control plane for Arcis. Vite + React 19 + TanStack Router on the client, Fastify 5 with node:sqlite on the server.',
    role: 'Creator',
    duration: 'Ongoing',
    client: 'Arcis',
    github: 'https://github.com/getarcis/arcis-dashboard',
  },

  // ── MIDDLE: other public showcased projects ──
  {
    slug: 'responza',
    title: 'Responza',
    subcategory: ['Full-Stack'],
    tags: ['TypeScript', 'AI', 'Voice', 'Multilingual', 'Hackathon'],
    year: '2026',
    desc: 'Multilingual AI voice triage layer that identifies emergencies, diverts non-emergency city-service calls, and gives human operators a structured real-time summary.',
    role: 'Engineer',
    duration: 'Hackathon',
    client: 'Team Project',
    github: 'https://github.com/Raghavgali/Responza',
  },
  {
    slug: 'flowsight-app',
    title: 'FlowSight',
    subcategory: ['Full-Stack'],
    tags: ['TypeScript', 'AI', 'Workflow Analytics'],
    year: '2026',
    desc: 'AI-powered workflow intelligence and delivery acceleration. TypeScript stack built around predictive throughput modeling.',
    role: 'Engineer',
    duration: 'Ongoing',
    client: 'Personal',
    github: 'https://github.com/Gagancm/FlowSight',
  },
  {
    slug: 'finsync',
    title: 'Finsync',
    subcategory: ['Full-Stack'],
    tags: ['JavaScript', 'Node.js', 'TSQL', 'Subscription Tracker'],
    year: '2025',
    desc: 'Centralized tracker for subscriptions, memberships, and warranties. Surfaces upcoming renewals and warranty windows so you stay ahead of unwanted charges.',
    role: 'Full-Stack Developer',
    duration: '4 Months',
    client: 'Personal',
    github: 'https://github.com/Gagancm/FinSync-Subscription-Membership-and-Warranty-Tracker.',
  },
  {
    slug: 'alphaearth-insurance',
    title: 'AlphaEarth Insurance',
    subcategory: ['Full-Stack'],
    tags: ['TypeScript', 'AI', 'Insurance', 'Hackathon'],
    year: '2025',
    desc: 'Hacknation AI Hackathon project using AlphaEarth geospatial data for insurance risk modeling. Live demo deployed on Vercel.',
    role: 'Engineer',
    duration: 'Hackathon',
    client: 'Hacknation Team',
    github: 'https://github.com/Hacknation-AI-Hackathon/AlphaEarth-Insurance',
    live: 'https://alpha-earth-insurance.vercel.app',
  },
  {
    slug: 'paperstack',
    title: 'Paperstack',
    subcategory: ['Front-End'],
    tags: ['React', 'Vite', 'TailwindCSS', 'iPad Pro'],
    year: '2026',
    desc: 'Notes-taking app designed for iPad Pro. React + Vite + TailwindCSS with handwriting-friendly layout and quick capture flow.',
    role: 'Creator',
    duration: 'Ongoing',
    client: 'Personal',
    github: 'https://github.com/Gagancm/paperstack',
  },
  {
    slug: 'soros-chatbot',
    title: 'Soros Chatbot',
    subcategory: ['Full-Stack'],
    tags: ['JavaScript', 'RAG', 'AI', 'LLM'],
    year: '2026',
    desc: 'RAG-powered chatbot for exploring George Soros\'s investment philosophy, macro strategy, and risk management principles.',
    role: 'Creator',
    duration: '2 Weeks',
    client: 'Personal',
    github: 'https://github.com/Gagancm/Soros-chatbot',
  },

  // ── BOTTOM: other arcis ecosystem repos ──
  {
    slug: 'arcis-academy',
    title: 'Arcis Academy',
    subcategory: ['Front-End'],
    tags: ['HTML', 'Cloudflare Pages', 'Education'],
    year: '2026',
    desc: 'A focused way to learn the stack behind the cloud. 151 lessons across 15 courses.',
    role: 'Creator',
    duration: 'Ongoing',
    client: 'Arcis',
    github: 'https://github.com/getarcis/arcis-academy',
    live: 'https://arcis-academy.pages.dev/learn/',
  },
  {
    slug: 'well-known-bots',
    title: 'Well Known Bots',
    subcategory: ['Full-Stack'],
    tags: ['JavaScript', 'Open Data', 'MIT', 'Bot Detection'],
    year: '2026',
    desc: 'MIT-licensed corpus of well-known bots, crawlers, monitors, scrapers, and AI agents. Powers Arcis in-process bot detection across Node, Python, and Go.',
    role: 'Creator',
    duration: 'Ongoing',
    client: 'Open Source',
    github: 'https://github.com/getarcis/well-known-bots',
  },
]

// ─── EXISTING dev project slugs in desired bottom-section order ────────
// (these get patched: order pushed below new entries, num renumbered)
const existingDevSlugs = [
  'portfolio-v2',
  'self-hosted-cloud',
  'cicd-pipeline',
  'siem-dashboard',
  'conifer-health-portal',
  'component-library',
]

// ─── Build a Sanity project document ───────────────────────────────────
function buildDoc(proj, num, order) {
  return {
    _type: 'project',
    _id: `project-${proj.slug}`,
    title: proj.title,
    slug: { _type: 'slug', current: proj.slug },
    num,
    categories: [{ _type: 'reference', _ref: 'category-development' }],
    subcategory: proj.subcategory,
    projectType: 'development',
    order,
    year: proj.year,
    tags: proj.tags,
    desc: proj.desc,
    role: proj.role,
    duration: proj.duration,
    client: proj.client,
    github: proj.github,
    live: proj.live,
  }
}

// ─── Run migration ─────────────────────────────────────────────────────
async function migrate() {
  console.log('Adding curated GitHub repos to development category...\n')

  // 1. Insert / update new projects at top (positions 1..N)
  console.log('NEW PROJECTS:')
  for (let i = 0; i < newDevProjects.length; i++) {
    const proj = newDevProjects[i]
    const order = i + 1
    const num = String(order).padStart(2, '0')
    const doc = buildDoc(proj, num, order)

    // createIfNotExists keeps any manually-added cover/modules safe on re-run
    const result = await client.createIfNotExists(doc)
    const wasNew = result._createdAt === result._updatedAt
    console.log(`  ${wasNew ? '+' : '='} ${num} ${proj.title}${wasNew ? '' : ' (already existed, left alone)'}`)
  }

  // 2. Push existing dev projects to the bottom by patching order + num only
  console.log('\nEXISTING PROJECTS (renumber + push to bottom):')
  const baseOrder = newDevProjects.length
  for (let i = 0; i < existingDevSlugs.length; i++) {
    const slug = existingDevSlugs[i]
    const newOrder = baseOrder + i + 1
    const newNum = String(newOrder).padStart(2, '0')

    const existing = await client.fetch(
      `*[_type == "project" && slug.current == $slug][0]{_id, title}`,
      { slug }
    )
    if (!existing) {
      console.log(`  ? ${slug} not found, skipping`)
      continue
    }
    await client.patch(existing._id).set({ order: newOrder, num: newNum }).commit()
    console.log(`  ~ ${newNum} ${existing.title}`)
  }

  console.log('\nDone.')
}

migrate().catch((err) => {
  console.error('Failed:', err.message)
  process.exit(1)
})
