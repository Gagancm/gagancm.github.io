# Ghost Blog — Unified Plan (Retheme + SEO + Performance)

> **Scope:** Transform Liebling Ghost theme to match Version2 portfolio design, while maintaining/improving the SEO and performance gains from the audit (SEO-AUDIT-RESULTS.md).

---

## Current State

### Retheme Progress
| Phase | Status |
|---|---|
| Phase 0–13 (Fonts, Colors, Frame, Navbar, Marquee, Hero, Cards, Wipe Reveals, Typography, Footer, Search, Dark Mode, Responsive, Featured Slider) | COMPLETED |
| Phase 14 (Static Assets) | PARTIAL (QR SVG done) |

### SEO/Performance Scores (Overgeared — Audit 3, 2026-03-28)
| Metric | Mobile | Desktop |
|---|---|---|
| Performance | 72 | 92 |
| SEO | 100 | 100 |
| Accessibility | 96 | 96 |
| Best Practices | 96 | 96 |
| LCP | 6.5s (red) | 1.1s (green) |
| CLS | 0 | 0.001 |
| TBT | 80ms | 120ms |

### SEO Fixes Already Applied (from audit)
- `index.hbs` — CSS background → real `<img>` with srcset + fetchpriority (fixed NO_LCP)
- `partials/hero.hbs` — fetchpriority="high", loading="eager", width/height (LCP 22s → 6.5s)
- `partials/loop.hbs` — alt="{{title}}", width/height (CLS fix + image indexing)
- `partials/header.hbs` — javascript:void(0) → `<button>` (crawlable links)
- `post.hbs` — Article JSON-LD schema + hero image preload in `<head>`
- `default.hbs` — canonical URL, removed unused gstatic preconnect

---

## Constraints
- **No build pipeline** — All changes in compiled CSS (`assets/css/app.css`) or inline in `default.hbs`
- **Fonts via CDN only** — Google Fonts `<link>` tags
- **Theme uploaded as .zip** — `npx bestzip "../ghost-liebling.zip" .`
- **Docker dev:** `docker run -d --name ghost-local -p 2368:2368 -v "D:/Projects/Portfolio/ghost-liebling-master:/var/lib/ghost/content/themes/liebling" -e NODE_ENV=development -e url=http://localhost:2368 ghost:5`

---

## Remaining Phases

### Phase 14: Static Assets (PARTIAL)
- [x] Copy `qr-email.svg` to `assets/images/`
- [ ] Remove old Source Sans Pro font files from `assets/fonts/` (dead weight in zip)
- [ ] Update theme screenshot (`assets/screenshot.jpg`)

### Phase 15: SEO Preservation — Verify Retheme Didn't Break Audit Fixes
**Priority: HIGH — Do this before any new work**

The retheme rewrote `default.hbs` and `partials/header.hbs`. Must verify these audit fixes survived:

| Check | File | What to verify |
|---|---|---|
| Canonical tag | `default.hbs` | `<link rel="canonical" href="{{url absolute="true"}}">` exists in `<head>` |
| No javascript:void | `partials/header.hbs` | Rethemed navbar uses `<button>` not `<a href="javascript:void(0)">` |
| No unused preconnect | `default.hbs` | No `fonts.gstatic.com` preconnect (we use Google Fonts CDN now, so this IS needed — re-evaluate) |
| Unsplash dns-prefetch | `default.hbs` | `<link rel="dns-prefetch" href="//images.unsplash.com">` present |
| JSON-LD on posts | `post.hbs` | Article schema still in `{{#contentFor "scripts"}}` — should be untouched |
| Hero fetchpriority | `partials/hero.hbs` | `fetchpriority="high"` + `loading="eager"` still on hero img |
| Loop alt text | `partials/loop.hbs` | `alt="{{title}}"` + width/height still on card images |
| Featured slider `<img>` | `index.hbs` | Real `<img>` with srcset (not CSS background-image) |

### Phase 16: SEO — Meta & Structured Data
**Priority: HIGH**

**16a. Site-level meta (Ghost Admin — manual)**
| Task | Where | Value |
|---|---|---|
| Site description | Settings → General | "Creative developer portfolio blog — design, development, cybersecurity, cloud, and open source" |
| Site cover image | Settings → Design | Upload optimized WebP hero, 1400px, < 200KB |
| OG image | Settings → Social → Facebook | Same hero image |
| Twitter card | Settings → Social → Twitter | Same hero image + @handle |
| Site logo | Settings → Design | Upload logo PNG/SVG |
| Google verification | Code Injection → Site Header | `<meta name="google-site-verification" content="...">` |
| Submit sitemap | Google Search Console | `/sitemap.xml` |
| Submit sitemap | Bing Webmaster Tools | `/sitemap.xml` |

**16b. Theme-level structured data**

Add to `default.hbs` `<head>`:
```html
{{!-- WebSite schema for sitelinks search box --}}
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "{{@site.title}}",
  "url": "{{@site.url}}",
  "description": "{{@site.description}}",
  "publisher": {
    "@type": "Person",
    "name": "Gagan CM"
  }
}
</script>
```

Already done in `post.hbs`: Article JSON-LD (from audit fix). No changes needed.

**16c. Open Graph fallbacks in `default.hbs` `<head>`**

Ghost auto-generates OG tags via `{{ghost_head}}`, but verify these exist:
- `og:title` — auto from Ghost
- `og:description` — auto from Ghost (needs site description set)
- `og:image` — auto from Ghost (needs site cover set)
- `og:url` — auto from Ghost
- `twitter:card` — auto from Ghost

### Phase 17: Performance — Quick Wins from Audit
**Priority: HIGH**

**17a. Remove Prism.js from Code Injection (Ghost Admin)**
- Ghost Admin → Settings → Code Injection → Site Header + Site Footer
- Delete all Prism `<link>` and `<script>` tags (v1.6.0, broken 404)
- Impact: removes 750ms render-blocking CSS on mobile, fixes 404 console error
- Projected: Best Practices 96 → 100, Mobile Perf +3 to +5

**17b. Jellyfin post image — re-upload as WebP**
- Download current PNG (1,600 KiB, 1920px) → Squoosh → WebP, 1200px, quality 80 → < 200KB
- Ghost Admin → Jellyfin post → replace feature image
- Projected: Mobile Perf +2 to +3

**17c. Unsplash URL optimization (9 posts)**
- Append `&w=1200&q=75&fm=webp` to each Unsplash feature image URL in Ghost Admin
- Do the LCP-critical one first: `photo-1586769852836` (Ghost Blog Platform / Search button)
- Total savings: ~3,365 KiB → ~500 KiB
- Projected: Mobile Perf +2 to +3

**17d. Font preloading**
Add to `default.hbs` `<head>` (after Google Fonts `<link>` tags):
```html
<link rel="preload" href="https://fonts.gstatic.com/s/barlow/v12/7cHpv4kjgoGqM7E_CVFYbGQ.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="https://fonts.gstatic.com/s/barlowcondensed/v12/HTxwL3I-JCGChYJ8VI-L6OO_au7B6xTrY3TWvA.woff2" as="font" type="font/woff2" crossorigin>
```
Note: Get exact URLs from Network tab after loading the page. Google Fonts URLs change with font subsets.

### Phase 18: Performance — Retheme-Specific Checks
**Priority: MEDIUM**

The retheme added significant inline CSS/JS to `default.hbs`. Must measure impact:

| Concern | What to check | Fix if needed |
|---|---|---|
| Inline CSS size | Measure the `<style>` block in bytes. If > 14KB uncompressed, it delays FCP | Move non-critical styles (hover effects, animations) to a `<link>` with `media="print" onload` trick |
| Marquee DOM cost | Two `<span>` elements with ~2700px text each, 36s infinite animation | Verify TBT isn't affected — `will-change: transform` should keep it on GPU |
| IntersectionObserver count | Wipe reveal observers on every `[data-wipe]` element | Should be fine — IO is cheap. Just verify no duplicate observers on re-render |
| SideNav scroll listener | `scroll` event on window for indicator position | Must use `requestAnimationFrame` or `passive: true` to avoid scroll jank |
| Page wipe overlay | `.p-page-wipe` full-screen element always in DOM | Verify `pointer-events: none` when inactive, no paint cost |

### Phase 19: Accessibility
**Priority: MEDIUM**

| Task | Details |
|---|---|
| Hero image alt | `partials/hero.hbs` — change `alt=""` to `alt="{{@site.title}} — {{title}}"` |
| Touch targets | Increase padding on `.m-featured-article__tag` to 48×48px minimum |
| SideNav `aria-label` | Add `aria-label="Scroll position indicator"` to `.p-sidenav` |
| Theme toggle `aria-label` | Add `aria-label="Toggle dark mode"` to toggle button |
| Skip nav link | Add `<a href="#main-content" class="sr-only">Skip to content</a>` at top of `<body>` |
| Keyboard nav | Verify all interactive elements in custom navbar are keyboard-focusable |
| Color contrast (dark mode) | Verify text at 70% opacity on #111 passes WCAG AA (4.5:1 ratio) |

### Phase 20: Advanced SEO
**Priority: LOW — do after all above is stable**

**20a. Breadcrumb schema on post pages**
Add to `post.hbs` JSON-LD:
```json
{
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "{{@site.url}}" },
    { "@type": "ListItem", "position": 2, "name": "{{title}}" }
  ]
}
```

**20b. Internal linking between related posts**
- Ghost supports "internal tags" — use them to group related posts
- Add "Related Posts" section to `post.hbs` using `{{#get "posts" filter="tags:[tag-slug]" limit="3"}}`

**20c. RSS feed verification**
- Ghost auto-generates `/rss/`. Verify it works and contains full content (not just excerpts)
- Submit RSS to Google News if applicable

**20d. robots.txt**
Ghost auto-generates `robots.txt`. Verify it allows crawling of all important pages and disallows `/ghost/` admin.

---

## Implementation Order (Remaining Work)

```
HIGH PRIORITY (do first)
│
├─ Phase 15: Verify retheme didn't break audit fixes
├─ Phase 17a: Remove Prism.js from Ghost Admin Code Injection
├─ Phase 17b: Jellyfin image → WebP re-upload
├─ Phase 17c: Unsplash URL params on 9 posts
├─ Phase 16a: Ghost Admin meta (site description, cover, verification)
├─ Phase 16b: WebSite JSON-LD in default.hbs
├─ Phase 14: Clean up old font files, update screenshot
│
MEDIUM PRIORITY (stabilize)
│
├─ Phase 18: Measure retheme inline CSS/JS performance impact
├─ Phase 17d: Font preloading (get exact URLs from Network tab)
├─ Phase 19: Accessibility fixes
├─ Phase 16c: Verify OG tags
│
LOW PRIORITY (polish)
│
├─ Phase 20a: Breadcrumb schema
├─ Phase 20b: Internal linking / related posts
├─ Phase 20c: RSS verification
├─ Phase 20d: robots.txt verification
│
INFRASTRUCTURE (not theme-level)
│
├─ CDN + HTTP/2 for TTFB improvement
├─ Security headers (HSTS, CSP, XFO) in Nginx/Caddy
├─ Lazy-load AdSense (advanced — for 90+ mobile)
```

---

## Score Projections (After All Fixes)

| Milestone | Mobile Perf | Desktop Perf | SEO | Best Practices |
|---|---|---|---|---|
| Current (Audit 3) | 72 | 92 | 100 | 96 |
| + Remove Prism + Jellyfin WebP + Unsplash params | ~80-83 | ~93-94 | 100 | 100 |
| + Font preload + inline CSS optimization | ~83-85 | ~94-95 | 100 | 100 |
| + CDN + HTTP/2 (infrastructure) | ~88-90 | ~96-98 | 100 | 100 |
| Theoretical ceiling (with AdSense) | ~90 | ~98 | 100 | 100 |

---

## Applies to All 3 Blogs

The Liebling theme fixes apply to Overgeared + Answers World (same theme). Looplife uses a different theme.

| Blog | Theme Upload | Manual Admin Tasks |
|---|---|---|
| Overgeared | Re-zip and upload rethemed Liebling | Remove Prism, fix images, set meta |
| Answers World | Upload same rethemed Liebling zip | Set site description, Google verification |
| Looplife | Separate theme — needs its own fetchpriority/alt/width fixes | Set site description, Google verification |

---

## Key Files

```
ghost-liebling-master/
├── default.hbs          # ALL custom CSS/JS inline here + WebSite JSON-LD (Phase 16b)
├── post.hbs             # Article JSON-LD + hero preload (from audit — DO NOT overwrite)
├── index.hbs            # Featured slider with real <img> srcset (from audit — DO NOT overwrite)
├── partials/
│   ├── header.hbs       # Custom navbar (rethemed — no javascript:void)
│   ├── hero.hbs         # fetchpriority + eager loading (from audit)
│   └── loop.hbs         # alt="{{title}}" + width/height (from audit)
├── assets/
│   ├── css/app.css      # Compiled CSS (font-family replaced)
│   └── images/qr-email.svg
└── package.json
```

---

## HBS Syntax Rules (from audit — prevent future errors)
1. Inside `{{...}}` use single quotes for attributes: `{{date published_at format='YYYY-MM-DD'}}`
2. `{{primary_author.url}}` is a property, not a helper — cannot take params like `absolute="true"`
3. Use `{{#foreach @site.navigation}}` not `{{#foreach navigation}}` in custom partials
4. Use `{{url absolute="true"}}` inside foreach for proper links
5. Remove `js-header` class from `<header>` — Liebling's headroom.js hides it on scroll
