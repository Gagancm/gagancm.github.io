/**
 * Migration script: Seeds Sanity with categories + all 20 projects from PAGE_CONFIG.
 *
 * Usage:
 *   cd studio
 *   node migrations/seedData.mjs
 *
 * Requires SANITY_STUDIO_PROJECT_ID in studio/.env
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
  token: process.env.SANITY_API_TOKEN, // needs editor/admin token
})

// ─── Categories ────────────────────────────────────────────
const categories = [
  {
    _id: 'category-design',
    _type: 'category',
    id: 'design',
    num: '01',
    title: 'Design',
    eyebrow: '01 — Design Projects',
    subtitle: 'UI/UX, Brand Identity, Visual Design & Motion',
    filters: ['All', 'Web Design', 'UI/UX', 'Branding', 'Illustration'],
    dateRange: '2023 — Present',
    order: 1,
  },
  {
    _id: 'category-development',
    _type: 'category',
    id: 'development',
    num: '02',
    title: 'Development',
    eyebrow: '02 — Development Projects',
    subtitle: 'Full-Stack, Front-End, Cloud & DevOps',
    filters: ['All', 'Full-Stack', 'Front-End', 'Cloud & DevOps'],
    dateRange: '2022 — Present',
    order: 2,
  },
  {
    _id: 'category-other',
    _type: 'category',
    id: 'other',
    num: '03',
    title: 'Other',
    eyebrow: '03 — Creative Works',
    subtitle: 'Artworks, Illustrations, Photography & More',
    filters: ['All', 'Illustration', 'Photography', 'Digital Art', 'Sketches'],
    dateRange: '2021 — Present',
    order: 3,
  },
]

// ─── Projects ──────────────────────────────────────────────
const designProjects = [
  { num: '01', slug: 'portfolio-website', title: 'Portfolio Website', subcategory: 'Web Design', tags: ['React', 'Vite', 'Framer Motion', 'CSS'], year: '2025', desc: 'Personal portfolio with scroll-driven animations, clip-path wipe reveals, and a bold red-black aesthetic.', role: 'Design & Development', duration: '3 Months', client: 'Personal', behance: 'https://behance.net/gagancm', projectType: 'design' },
  { num: '02', slug: 'flowsight-dashboard', title: 'FlowSight Dashboard', subcategory: 'UI/UX', tags: ['Figma', 'Data Viz', 'Dashboard', 'SaaS'], year: '2024', desc: 'AI-powered analytics dashboard — real-time data visualization, dark mode, and modular widget system.', role: 'UI/UX Design', duration: '6 Weeks', client: 'Concept Project', behance: 'https://behance.net/gagancm', projectType: 'design' },
  { num: '03', slug: 'anavarna-brand-identity', title: 'Anavarna Brand Identity', subcategory: 'Branding', tags: ['Illustrator', 'Brand Strategy', 'Packaging'], year: '2023', desc: 'End-to-end brand identity for a sustainable product brand — logo, packaging, and visual language.', role: 'Brand Design', duration: '2 Months', client: 'Anavarna', behance: 'https://behance.net/gagancm', projectType: 'design' },
  { num: '04', slug: 'fitness-app-concept', title: 'Fitness App Concept', subcategory: 'UI/UX', tags: ['Figma', 'Prototyping', 'iOS', 'Mobile'], year: '2024', desc: 'iOS fitness app concept with workout tracking, progress visualization, and social features.', role: 'UI/UX Design', duration: '4 Weeks', client: 'Concept Project', behance: 'https://behance.net/gagancm', projectType: 'design' },
  { num: '05', slug: 'saas-landing-page', title: 'SaaS Landing Page', subcategory: 'Web Design', tags: ['Figma', 'Web Design', 'Conversion'], year: '2024', desc: 'High-conversion SaaS landing page design with motion prototypes and responsive layout system.', role: 'Web Design', duration: '3 Weeks', client: 'Concept Project', behance: 'https://behance.net/gagancm', projectType: 'design' },
  { num: '06', slug: 'design-system', title: 'Design System', subcategory: 'UI/UX', tags: ['Figma', 'Tokens', 'Components', 'Documentation'], year: '2024', desc: 'Scalable component library with design tokens, accessibility standards, and developer handoff specs.', role: 'Design Systems', duration: '8 Weeks', client: 'Internal', behance: 'https://behance.net/gagancm', projectType: 'design' },
  { num: '07', slug: '3d-product-renders', title: '3D Product Renders', subcategory: 'Illustration', tags: ['Blender', '3D', 'Product Viz', 'Lighting'], year: '2023', desc: 'Photorealistic 3D product renders and mockups for brand presentations and social media.', role: '3D Artist', duration: 'Ongoing', client: 'Multiple Clients', behance: 'https://behance.net/gagancm', projectType: 'design' },
  { num: '08', slug: 'campaign-visuals', title: 'Campaign Visuals', subcategory: 'Branding', tags: ['Photoshop', 'Social Media', 'Art Direction'], year: '2023', desc: 'Social media campaign design — visual identity, templates, and motion graphics for brand launches.', role: 'Art Direction', duration: '5 Weeks', client: 'Multiple Clients', behance: 'https://behance.net/gagancm', projectType: 'design' },
]

const developmentProjects = [
  { num: '01', slug: 'portfolio-v2', title: 'Portfolio V2', subcategory: 'Front-End', tags: ['React', 'Vite', 'Framer Motion', 'CSS'], year: '2025', desc: 'Scroll-driven portfolio with custom animation system, clip-path reveals, and sticky marquee.', role: 'Front-End Developer', duration: '3 Months', client: 'Personal', github: 'https://github.com/Gagancm', projectType: 'development' },
  { num: '02', slug: 'siem-dashboard', title: 'SIEM Dashboard', subcategory: 'Full-Stack', tags: ['React.js', 'Splunk', 'REST API', 'Node.js'], year: '2024', desc: 'Enterprise security dashboard integrating Splunk SIEM with real-time threat monitoring and custom alert rules.', role: 'Lead Frontend Developer', duration: '12 Months', client: 'Accenture', projectType: 'development' },
  { num: '03', slug: 'conifer-health-portal', title: 'Conifer Health Portal', subcategory: 'Full-Stack', tags: ['Angular', 'Blazor', 'MS SQL', 'Python'], year: '2025', desc: 'Healthcare data portal with optimized stored procedures, predictive analytics, and streamlined provider workflows.', role: 'Software Development Intern', duration: '5 Months', client: 'Conifer Health Solutions', projectType: 'development' },
  { num: '04', slug: 'self-hosted-cloud', title: 'Self-Hosted Cloud', subcategory: 'Cloud & DevOps', tags: ['Docker', 'Traefik', 'Linux', 'Nginx'], year: '2023', desc: 'Fully Dockerized self-hosted infrastructure — blog, media server, reverse proxy, and automated backups.', role: 'DevOps / Homelab', duration: 'Ongoing', client: 'Personal', github: 'https://github.com/Gagancm', live: 'https://overgeared.me', projectType: 'development' },
  { num: '05', slug: 'cicd-pipeline', title: 'CI/CD Pipeline', subcategory: 'Cloud & DevOps', tags: ['GitHub Actions', 'Docker', 'Terraform', 'AWS'], year: '2023', desc: 'Automated build, test, and deploy pipeline with infrastructure-as-code and multi-environment staging.', role: 'DevOps Engineer', duration: '6 Weeks', client: 'Personal', github: 'https://github.com/Gagancm', projectType: 'development' },
  { num: '06', slug: 'component-library', title: 'Component Library', subcategory: 'Front-End', tags: ['React', 'TypeScript', 'Storybook', 'CSS Modules'], year: '2024', desc: 'Reusable component library with TypeScript, Storybook docs, and automated visual regression tests.', role: 'Frontend Engineer', duration: '8 Weeks', client: 'Accenture', projectType: 'development' },
]

const otherProjects = [
  { num: '01', slug: 'urban-fragments', title: 'Urban Fragments', subcategory: 'Photography', tags: ['Street Photography', 'Black & White', 'Urban'], year: '2024', desc: 'A street photography series capturing raw moments, textures, and light across city landscapes.', role: 'Photographer', duration: 'Ongoing', client: 'Personal', behance: 'https://behance.net/gagancm', projectType: 'gallery' },
  { num: '02', slug: 'character-concepts', title: 'Character Concepts', subcategory: 'Illustration', tags: ['Procreate', 'Character Design', 'Digital'], year: '2024', desc: 'Original character designs and concept art — stylized figures with bold linework and expressive color palettes.', role: 'Illustrator', duration: 'Ongoing', client: 'Personal', behance: 'https://behance.net/gagancm', projectType: 'gallery' },
  { num: '03', slug: 'abstract-compositions', title: 'Abstract Compositions', subcategory: 'Digital Art', tags: ['Photoshop', 'Abstract', 'Mixed Media'], year: '2023', desc: 'Experimental abstract compositions blending photography, texture, and digital manipulation.', role: 'Digital Artist', duration: 'Ongoing', client: 'Personal', behance: 'https://behance.net/gagancm', projectType: 'gallery' },
  { num: '04', slug: 'ink-and-paper', title: 'Ink & Paper', subcategory: 'Sketches', tags: ['Pen & Ink', 'Sketchbook', 'Traditional'], year: '2023', desc: 'Traditional pen and ink sketches — architecture studies, figure drawing, and daily doodles.', role: 'Artist', duration: 'Ongoing', client: 'Personal', behance: 'https://behance.net/gagancm', projectType: 'gallery' },
  { num: '05', slug: 'nature-close-ups', title: 'Nature Close-Ups', subcategory: 'Photography', tags: ['Macro', 'Nature', 'Color'], year: '2024', desc: 'Macro photography exploring the patterns, colors, and textures found in nature up close.', role: 'Photographer', duration: 'Ongoing', client: 'Personal', behance: 'https://behance.net/gagancm', projectType: 'gallery' },
  { num: '06', slug: 'poster-series', title: 'Poster Series', subcategory: 'Illustration', tags: ['Illustrator', 'Typography', 'Poster Design'], year: '2023', desc: 'Bold typographic poster designs — event posters, movie tributes, and experimental layout compositions.', role: 'Graphic Designer', duration: '6 Weeks', client: 'Personal', behance: 'https://behance.net/gagancm', projectType: 'gallery' },
]

// ─── Build Sanity documents ────────────────────────────────
function buildProjectDoc(proj, categoryRef, order) {
  return {
    _type: 'project',
    _id: `project-${proj.slug}`,
    title: proj.title,
    slug: { _type: 'slug', current: proj.slug },
    num: proj.num,
    category: { _type: 'reference', _ref: categoryRef },
    subcategory: proj.subcategory,
    projectType: proj.projectType,
    order,
    year: proj.year,
    tags: proj.tags,
    desc: proj.desc,
    role: proj.role,
    duration: proj.duration,
    client: proj.client,
    behance: proj.behance || undefined,
    github: proj.github || undefined,
    live: proj.live || undefined,
  }
}

// ─── Site Settings ─────────────────────────────────────────
const siteSettings = {
  _id: 'siteSettings',
  _type: 'siteSettings',
  name: 'Gagan CM',
  title: 'Creative Developer & Designer',
  bio: 'UI/UX designer, front-end developer, and visual storyteller.',
  email: 'contact@gagancm.me',
  behance: 'https://behance.net/gagancm',
  github: 'https://github.com/Gagancm',
  linkedin: 'https://linkedin.com/in/gagancm',
  siteUrl: 'https://gagancm.me',
  metaDescription: 'Portfolio of Gagan CM — creative developer and designer specializing in UI/UX design, front-end development, and visual storytelling.',
}

// ─── Run migration ─────────────────────────────────────────
async function migrate() {
  console.log('🚀 Starting Sanity data migration...\n')

  // 1. Create categories
  console.log('📁 Creating categories...')
  for (const cat of categories) {
    await client.createOrReplace(cat)
    console.log(`   ✓ ${cat.title} (${cat.id})`)
  }

  // 2. Create design projects
  console.log('\n🎨 Creating design projects...')
  for (let i = 0; i < designProjects.length; i++) {
    const doc = buildProjectDoc(designProjects[i], 'category-design', i + 1)
    await client.createOrReplace(doc)
    console.log(`   ✓ ${doc.num} ${doc.title}`)
  }

  // 3. Create development projects
  console.log('\n💻 Creating development projects...')
  for (let i = 0; i < developmentProjects.length; i++) {
    const doc = buildProjectDoc(developmentProjects[i], 'category-development', i + 1)
    await client.createOrReplace(doc)
    console.log(`   ✓ ${doc.num} ${doc.title}`)
  }

  // 4. Create other projects
  console.log('\n📷 Creating other projects...')
  for (let i = 0; i < otherProjects.length; i++) {
    const doc = buildProjectDoc(otherProjects[i], 'category-other', i + 1)
    await client.createOrReplace(doc)
    console.log(`   ✓ ${doc.num} ${doc.title}`)
  }

  // 5. Create site settings
  console.log('\n⚙  Creating site settings...')
  await client.createOrReplace(siteSettings)
  console.log('   ✓ Site Settings')

  console.log('\n✅ Migration complete! 3 categories + 20 projects + site settings created.')
  console.log('   Open Sanity Studio to verify: http://localhost:3333')
}

migrate().catch((err) => {
  console.error('❌ Migration failed:', err.message)
  process.exit(1)
})
