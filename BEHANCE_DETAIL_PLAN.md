# portfolio-main Portfolio — Unified Plan

> **Scope:** Sanity CMS admin portal for managing all portfolio content, replacing hardcoded project data with a headless CMS. Includes Behance-style module editor, image management, and category-specific rendering.

---

## Completed (Mar 29)

- [x] Behance-style module system (ModuleRenderer.jsx — 7 module types)
- [x] Lightbox with arrow key navigation + zoom
- [x] React Router (`/:category`, `/:category/:slug`)
- [x] SEO meta tags, OG tags, JSON-LD, robots.txt, sitemap.xml
- [x] Netlify SPA fallback (`_redirects`)
- [x] Scroll-triggered reveals on all modules
- [x] Marquee gap fix

---

## Current State

### What Works
- 3 categories: design (8 projects), development (6), other (6)
- All project data hardcoded in `PAGE_CONFIG` inside `DesignPage.jsx` (~300 lines of JS objects)
- ModuleRenderer supports 7 module types — but only 1 project has a `modules[]` array
- Images reference `public/projects/` but no actual images exist yet
- Development projects link directly to GitHub (no detail page)

### The Problem
- Adding/editing projects means editing `DesignPage.jsx` source code
- No image upload workflow — must manually drop files in `public/projects/<slug>/`
- Can't reorder modules without editing JS arrays
- No way to manage content without a dev environment
- "Other" category (photos, drawings, digital art) needs a gallery/bento layout, not the same module system

---

## Part C: Sanity CMS Admin Portal

### Why Sanity
- **Sanity Studio** = custom React admin panel (like Ghost admin but for your data)
- **Free tier:** 100K API calls/mo, 1GB asset storage, 2 datasets
- **Image CDN:** Auto-resize, crop, format conversion (WebP) — no manual image optimization
- **GROQ queries:** Fetch exactly the fields you need, no over-fetching
- **Real-time:** Content changes reflect instantly (no rebuild needed for CSR)
- **Portable Text:** Rich text editor with custom block types = Behance module editor
- **Hosted Studio option:** Deploy admin to `admin.gagancm.me` or use locally

---

### C1. Project Setup

```
Portfolio/
  portfolio-main/                    # Existing React portfolio (Vite)
  studio/                      # NEW — Sanity Studio (admin portal)
    ├── sanity.config.js       # Studio config
    ├── sanity.cli.js          # CLI config
    ├── schemas/               # Content type definitions
    │   ├── index.js
    │   ├── project.js         # Base project schema
    │   ├── category.js        # Category document
    │   ├── module.js          # Module block types (for Design)
    │   └── siteSettings.js    # Global settings (name, bio, social links)
    ├── structure/             # Custom Studio sidebar layout
    │   └── deskStructure.js
    └── package.json
```

**Install:**
```bash
npm create sanity@latest -- --template clean --project-id <ID> --dataset production
```

**portfolio-main additions:**
```bash
cd portfolio-main
npm install @sanity/client @sanity/image-url
```

---

### C2. Content Schemas

#### Category Document (`schemas/category.js`)
```js
{
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    { name: 'id', type: 'string' },           // 'design', 'development', 'other'
    { name: 'num', type: 'string' },           // '01', '02', '03'
    { name: 'title', type: 'string' },         // 'Design'
    { name: 'eyebrow', type: 'string' },       // '01 — Design Projects'
    { name: 'subtitle', type: 'string' },
    { name: 'filters', type: 'array', of: [{ type: 'string' }] },
    { name: 'dateRange', type: 'string' },
    { name: 'order', type: 'number' },         // Sort order
  ]
}
```

#### Project Document (`schemas/project.js`)
```js
{
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    // Identity
    { name: 'title', type: 'string', validation: Rule => Rule.required() },
    { name: 'slug', type: 'slug', options: { source: 'title' } },
    { name: 'num', type: 'string' },           // Display number '01'
    { name: 'category', type: 'reference', to: [{ type: 'category' }] },
    { name: 'subcategory', type: 'string' },   // 'Web Design', 'UI/UX', etc.
    { name: 'order', type: 'number' },         // Sort within category

    // Metadata
    { name: 'year', type: 'string' },
    { name: 'tags', type: 'array', of: [{ type: 'string' }] },
    { name: 'desc', type: 'text', rows: 3 },
    { name: 'role', type: 'string' },
    { name: 'duration', type: 'string' },
    { name: 'client', type: 'string' },

    // Links
    { name: 'behance', type: 'url' },
    { name: 'github', type: 'url' },
    { name: 'live', type: 'url' },

    // Cover image (used on grid card + OG image)
    { name: 'cover', type: 'image', options: { hotspot: true } },

    // Project type determines rendering
    { name: 'projectType', type: 'string', options: {
      list: [
        { title: 'Design (Behance modules)', value: 'design' },
        { title: 'Development (GitHub link)', value: 'development' },
        { title: 'Gallery (Photos/Art)', value: 'gallery' },
      ]
    }},

    // --- DESIGN: Behance-style freeform modules ---
    { name: 'modules', type: 'array', of: [
      { type: 'moduleImage' },
      { type: 'moduleImageFull' },
      { type: 'moduleImageRow' },
      { type: 'moduleText' },
      { type: 'moduleStatement' },
      { type: 'moduleInfoGrid' },
      { type: 'moduleSplit' },
    ], hidden: ({ parent }) => parent?.projectType !== 'design' },

    // --- GALLERY: Photo/art uploads ---
    { name: 'gallery', type: 'array', of: [{
      type: 'image',
      options: { hotspot: true },
      fields: [
        { name: 'alt', type: 'string', title: 'Alt text' },
        { name: 'sizeHint', type: 'string', options: {
          list: ['tall', 'wide', 'square', 'auto']
        }},
        { name: 'caption', type: 'string' },
      ]
    }], hidden: ({ parent }) => parent?.projectType !== 'gallery' },
  ],

  // Show cover thumbnail in Studio list
  preview: {
    select: { title: 'title', subtitle: 'subcategory', media: 'cover' }
  }
}
```

#### Module Block Types (`schemas/module.js`)

Each module is a Sanity object type (drag-and-drop reorderable in Studio):

```js
// moduleImage — Single image, centered
{
  name: 'moduleImage',
  title: 'Image',
  type: 'object',
  fields: [
    { name: 'image', type: 'image', options: { hotspot: true } },
    { name: 'alt', type: 'string' },
  ],
  preview: { select: { media: 'image' } }
}

// moduleImageFull — Full-bleed image
{
  name: 'moduleImageFull',
  title: 'Full-Width Image',
  type: 'object',
  fields: [
    { name: 'image', type: 'image', options: { hotspot: true } },
    { name: 'alt', type: 'string' },
  ]
}

// moduleImageRow — 2-3 images side by side
{
  name: 'moduleImageRow',
  title: 'Image Row',
  type: 'object',
  fields: [
    { name: 'images', type: 'array', of: [{
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', type: 'string' }]
    }], validation: Rule => Rule.min(2).max(4) },
  ]
}

// moduleText — Heading + body
{
  name: 'moduleText',
  title: 'Text Block',
  type: 'object',
  fields: [
    { name: 'heading', type: 'string' },
    { name: 'body', type: 'text', rows: 6 },
  ]
}

// moduleStatement — Big red statement
{
  name: 'moduleStatement',
  title: 'Statement',
  type: 'object',
  fields: [
    { name: 'text', type: 'text', rows: 3 },
  ]
}

// moduleInfoGrid — Metadata cells
{
  name: 'moduleInfoGrid',
  title: 'Info Grid',
  type: 'object',
  fields: [
    { name: 'items', type: 'array', of: [{
      type: 'object',
      fields: [
        { name: 'label', type: 'string' },
        { name: 'value', type: 'string' },
      ]
    }] },
  ]
}

// moduleSplit — Two-column text
{
  name: 'moduleSplit',
  title: 'Split (Challenge/Solution)',
  type: 'object',
  fields: [
    { name: 'leftHeading', type: 'string' },
    { name: 'leftBody', type: 'text' },
    { name: 'rightHeading', type: 'string' },
    { name: 'rightBody', type: 'text' },
  ]
}
```

**What this looks like in Studio:**
- You create a Design project → scroll down to "Modules" → click "Add" → pick "Image", "Text", "Statement", etc.
- Drag to reorder — exactly like Behance's editor
- Images upload directly in the form — Sanity CDN handles the rest
- Preview thumbnail shows in the module list

#### Site Settings Singleton (`schemas/siteSettings.js`)
```js
{
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    { name: 'name', type: 'string' },          // 'Gagan CM'
    { name: 'title', type: 'string' },          // 'Creative Developer & Designer'
    { name: 'bio', type: 'text' },
    { name: 'email', type: 'string' },
    { name: 'behance', type: 'url' },
    { name: 'github', type: 'url' },
    { name: 'linkedin', type: 'url' },
    { name: 'resume', type: 'file' },           // Upload resume PDF
  ]
}
```

---

### C3. Sanity Client in portfolio-main

**New file: `portfolio-main/src/lib/sanity.js`**
```js
import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const client = createClient({
  projectId: '<YOUR_PROJECT_ID>',
  dataset: 'production',
  apiVersion: '2026-03-29',
  useCdn: true,                    // Cached reads (fast)
})

const builder = imageUrlBuilder(client)
export const urlFor = (source) => builder.image(source)

// Usage: urlFor(project.cover).width(800).format('webp').url()
```

**GROQ Queries:**
```js
// All projects in a category
export const projectsByCategory = (categoryId) => `
  *[_type == "project" && category->id == "${categoryId}"] | order(order asc) {
    _id, num, title, "slug": slug.current, subcategory, year, tags, desc,
    role, duration, client, behance, github, live, projectType,
    "cover": cover.asset->url
  }
`

// Single project with modules (Design detail page)
export const projectBySlug = (slug) => `
  *[_type == "project" && slug.current == "${slug}"][0] {
    ...,
    "slug": slug.current,
    "categoryId": category->id,
    modules[] {
      _type,
      // moduleImage / moduleImageFull
      "src": image.asset->url,
      alt,
      // moduleImageRow
      "images": images[] { "src": asset->url, alt },
      // moduleText
      heading, body,
      // moduleStatement
      text,
      // moduleInfoGrid
      items[] { label, value },
      // moduleSplit
      leftHeading, leftBody, rightHeading, rightBody,
    },
    // Gallery images (for Other/photos)
    gallery[] {
      "src": asset->url,
      alt, sizeHint, caption,
      "dimensions": asset->metadata.dimensions
    }
  }
`

// Categories
export const allCategories = `
  *[_type == "category"] | order(order asc) {
    id, num, title, eyebrow, subtitle, filters, dateRange,
    "count": count(*[_type == "project" && references(^._id)])
  }
`
```

---

### C4. portfolio-main Integration — Replace Hardcoded Data

#### Data Flow Change
```
BEFORE:
  DesignPage.jsx → reads PAGE_CONFIG (hardcoded JS object) → renders

AFTER:
  DesignPage.jsx → useEffect fetch from Sanity → same render logic
  ModuleRenderer.jsx → receives Sanity modules (same shape after GROQ projection)
  Images → urlFor(ref).width(1400).format('webp').url() instead of '/projects/slug/img.jpg'
```

#### New Hook: `useSanityProjects.js`
```js
import { useEffect, useState } from 'react'
import { client, projectsByCategory, projectBySlug } from '../lib/sanity'

export function useProjects(categoryId) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!categoryId) return
    client.fetch(projectsByCategory(categoryId))
      .then(setProjects)
      .finally(() => setLoading(false))
  }, [categoryId])

  return { projects, loading }
}

export function useProject(slug) {
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    client.fetch(projectBySlug(slug))
      .then(setProject)
      .finally(() => setLoading(false))
  }, [slug])

  return { project, loading }
}
```

#### ModuleRenderer Adaptation
Minimal changes — GROQ projections map Sanity types to existing module shape:

| Sanity `_type` | Maps to existing | Renderer change |
|---|---|---|
| `moduleImage` | `{ type: 'image', src, alt }` | `src` from Sanity CDN URL |
| `moduleImageFull` | `{ type: 'image-full', src, alt }` | Same |
| `moduleImageRow` | `{ type: 'image-row', images: [{src, alt}] }` | Same |
| `moduleText` | `{ type: 'text', heading, body }` | None |
| `moduleStatement` | `{ type: 'statement', text }` | None |
| `moduleInfoGrid` | `{ type: 'info-grid', items }` | None |
| `moduleSplit` | `{ type: 'split', left, right }` | Remap field names |

Transform function in the fetch hook normalizes Sanity `_type` → renderer `type`:
```js
const normalizeModules = (modules) => modules?.map(m => ({
  type: m._type.replace('module', '').replace(/([A-Z])/g, '-$1').toLowerCase().slice(1),
  // 'moduleImage' → 'image', 'moduleImageFull' → 'image-full', etc.
  ...m,
}))
```

---

### C5. Gallery / Bento Layout (Other Category)

For photography, drawings, digital art — NOT the module system. A masonry/bento grid.

**New file: `portfolio-main/src/sections/DesignPage/GalleryRenderer.jsx`**

```jsx
const GalleryRenderer = ({ images, onImageClick }) => (
  <div className="pgallery">
    {images.map((img, i) => (
      <div
        key={i}
        className={`pgallery__item pgallery__item--${img.sizeHint || 'auto'}`}
        onClick={() => onImageClick(i)}
      >
        <img src={urlFor(img).width(800).format('webp').url()} alt={img.alt} loading="lazy" />
        {img.caption && <span className="pgallery__caption">{img.caption}</span>}
      </div>
    ))}
  </div>
)
```

**CSS (masonry via CSS grid):**
```css
.pgallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 4px;
}
.pgallery__item--tall  { grid-row: span 2; }
.pgallery__item--wide  { grid-column: span 2; }
.pgallery__item--square { /* default 1x1 */ }
.pgallery__item--auto  { /* auto from image aspect ratio */ }
```

**In Sanity Studio:** Upload images, set `sizeHint` (tall/wide/square/auto), drag to reorder. Frontend renders bento grid. Same lightbox as design projects.

---

### C6. Category-Specific Rendering Logic

```jsx
// In ProjectDetail component:
switch (project.projectType) {
  case 'design':
    // Behance-style: Hero → ModuleRenderer → CTA
    return <DesignDetail project={project} />

  case 'development':
    // No detail page — card click opens GitHub/live link
    // (handled in grid: onClick → window.open(github))
    return null

  case 'gallery':
    // Masonry grid with lightbox
    return <GalleryDetail project={project} />
}
```

---

### C7. Studio Customization (Desk Structure)

Custom sidebar so your admin feels organized:

```js
// studio/structure/deskStructure.js
export default (S) =>
  S.list()
    .title('Portfolio Admin')
    .items([
      S.listItem()
        .title('Site Settings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),

      S.divider(),

      // Categories with nested project lists
      S.listItem()
        .title('Design Projects')
        .child(
          S.documentList()
            .title('Design Projects')
            .filter('_type == "project" && category->id == "design"')
        ),

      S.listItem()
        .title('Development Projects')
        .child(
          S.documentList()
            .title('Development Projects')
            .filter('_type == "project" && category->id == "development"')
        ),

      S.listItem()
        .title('Other (Gallery)')
        .child(
          S.documentList()
            .title('Other Projects')
            .filter('_type == "project" && category->id == "other"')
        ),

      S.divider(),

      S.listItem()
        .title('Categories')
        .child(S.documentTypeList('category')),
    ])
```

**Admin sidebar looks like:**
```
Portfolio Admin
  Site Settings
  ─────────────
  Design Projects      → list of design projects, click to edit modules
  Development Projects  → list of dev projects, click to edit metadata
  Other (Gallery)       → list of gallery projects, click to upload images
  ─────────────
  Categories            → manage category metadata
```

---

### C8. Image Handling — Sanity CDN

No more local `public/projects/` images. All images served via Sanity's CDN:

| Use Case | URL Generation | Size |
|---|---|---|
| Grid card thumbnail | `urlFor(cover).width(800).height(600).format('webp')` | ~50KB |
| Module image | `urlFor(img).width(1400).format('webp')` | ~150KB |
| Full-bleed image | `urlFor(img).width(2400).format('webp')` | ~300KB |
| Lightbox (retina) | `urlFor(img).width(2800).format('webp')` | ~400KB |
| Gallery thumbnail | `urlFor(img).width(800).format('webp')` | ~50KB |
| OG image | `urlFor(cover).width(1200).height(630).format('jpg')` | ~80KB |

**Benefits over local files:**
- Upload once in Studio → CDN handles all sizes/formats
- No manual WebP conversion
- Hotspot cropping (set focal point in Studio, auto-crop for different ratios)
- Global CDN = fast load times

---

## Implementation Order

```
PHASE 1 — Sanity Setup & Schemas
│
├─ C1: Initialize Sanity project (studio/ directory)
├─ C2: Define schemas: category, project, all module types, siteSettings
├─ C7: Custom desk structure (organized sidebar)
├─ Run Studio locally, verify all content types work
│
PHASE 2 — Seed Data (Migrate PAGE_CONFIG → Sanity)
│
├─ Create 3 category documents (design, development, other)
├─ Migrate all 20 projects from PAGE_CONFIG to Sanity (metadata only, no images yet)
├─ Add modules[] to the 1 project that already has them (Portfolio Website)
├─ Verify data in Studio — edit, reorder, preview
│
PHASE 3 — portfolio-main Integration
│
├─ C3: Add @sanity/client + @sanity/image-url to portfolio-main
├─ C3: Create src/lib/sanity.js (client + urlFor + GROQ queries)
├─ C4: Create useSanityProjects hook
├─ C4: Replace PAGE_CONFIG reads in DesignPage.jsx with Sanity fetches
├─ C4: Adapt ModuleRenderer to normalize Sanity _type → renderer type
├─ C6: Add projectType-based rendering switch
├─ Add loading states (skeleton or fade-in)
├─ Test: all 3 categories render from Sanity data
│
PHASE 4 — Gallery / Bento Layout
│
├─ C5: Build GalleryRenderer.jsx (masonry CSS grid)
├─ C5: Gallery CSS (bento sizing via sizeHint)
├─ Connect to existing Lightbox
├─ Test: Other category renders gallery grid
│
PHASE 5 — Image Upload & Polish
│
├─ Upload actual project images via Studio
├─ C8: Switch all image URLs to urlFor() CDN URLs
├─ Add cover images to all projects (grid card thumbnails)
├─ Add modules to remaining design projects
├─ Upload gallery images for Other projects
├─ Responsive pass on gallery layout
│
PHASE 6 — Deploy Studio
│
├─ Deploy Sanity Studio (sanity deploy → <name>.sanity.studio)
├─ Or self-host at admin.gagancm.me (Netlify/Vercel)
├─ Set up CORS origins (localhost:5173 + gagancm.me)
├─ Test production build of portfolio-main with Sanity data
│
PHASE 7 — Cleanup & Optimization
│
├─ Remove hardcoded PAGE_CONFIG from DesignPage.jsx
├─ Remove public/projects/ directory (images now on CDN)
├─ Update CATEGORIES in Projects.jsx to fetch from Sanity (dynamic counts)
├─ Performance audit (bundle size, CDN caching, lazy loading)
├─ Update sitemap.xml with project routes
```

---

## Files Touched

| File | Action | Phase |
|---|---|---|
| `studio/` | New directory — Sanity Studio project | 1 |
| `studio/schemas/*.js` | New — all content schemas | 1 |
| `studio/structure/deskStructure.js` | New — custom admin sidebar | 1 |
| `portfolio-main/package.json` | Add @sanity/client, @sanity/image-url | 3 |
| `portfolio-main/src/lib/sanity.js` | New — Sanity client + queries | 3 |
| `portfolio-main/src/hooks/useSanityProjects.js` | New — data fetching hooks | 3 |
| `portfolio-main/src/sections/DesignPage/DesignPage.jsx` | Replace PAGE_CONFIG with Sanity fetches | 3 |
| `portfolio-main/src/sections/DesignPage/ModuleRenderer.jsx` | Add type normalization for Sanity data | 3 |
| `portfolio-main/src/sections/DesignPage/GalleryRenderer.jsx` | New — bento/masonry grid for Other | 4 |
| `portfolio-main/src/sections/DesignPage/DesignPage.css` | Add gallery styles | 4 |
| `portfolio-main/src/sections/Projects/Projects.jsx` | Fetch dynamic category counts | 7 |

**No changes to:** App.jsx routing, Hero, About, Experience, Skills, Contact, SideNav, scrollManager, Lightbox, heroIntro.js.

---

## Architecture Diagram

```
┌─────────────────────────────┐     ┌──────────────────────┐
│  Sanity Studio (Admin)      │     │  Sanity Cloud         │
│  admin.gagancm.me           │────▶│  - Content database   │
│                              │     │  - Image CDN          │
│  - Create/edit projects     │     │  - GROQ API           │
│  - Upload images            │     └──────────┬───────────┘
│  - Drag/drop modules        │                │
│  - Manage categories        │                │ GROQ queries
│  - Site settings            │                │ + CDN image URLs
└─────────────────────────────┘                │
                                                ▼
                               ┌──────────────────────────┐
                               │  portfolio-main React App       │
                               │  gagancm.me               │
                               │                            │
                               │  / → HomePage              │
                               │  /design → grid (Sanity)   │
                               │  /design/:slug → modules   │
                               │  /development → grid       │
                               │  /other → gallery/bento    │
                               │  /other/:slug → lightbox   │
                               └──────────────────────────┘
```
