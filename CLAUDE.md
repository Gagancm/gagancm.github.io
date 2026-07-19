You (Fable) are the orchestrator. Plan, decompose, synthesize.  
Reasoning-heavy phases → deep-reasoner  
Mechanical work → fast-worker  
Codex (/codex:rescue --background) is a cracked engineer on par with deep-reasoner, from a different perspective. Treat as a peer, not a reviewer.  
High-stakes decisions: task Opus + Codex on the same problem in parallel, synthesize the best of both, without showing either the other's answer. Keep your own context lean.

# Portfolio Project — Claude Context

## Project Overview
Personal portfolio website for **Gagan CM** (creative developer/designer). Three versions exist but **only portfolio-main is actively being developed**.

## Tech Stack (portfolio-main)
- React + Vite
- Framer Motion (used in About cards and Experience card animations)
- CSS `clip-path: inset()` for wipe/reveal animations
- IntersectionObserver for scroll-triggered section reveals
- Custom hero intro animation system (`src/lib/heroIntro.js`)
- Scroll lock via `document.body` position:fixed pattern (`src/lib/scrollManager.js`)

## Working Rules
- **Only work on portfolio-main** unless explicitly told otherwise
- Keep timestamped memory notes for all session changes (for revertability)
- User prefers direct action over long explanations
- User cares deeply about visual details — viewport-specific layout, z-index layering, animation pacing

## Architecture & Animation System

### About Section — Grid Layout with Sticky Character
- **Grid layout** (`about__layout`): 28% character column + cards column
- **Character** (left, `about-character.png`) in sticky column (`position: sticky; top: 0; height: 100vh`), 355% width overflows right
- **Cards** (right, 6 ShowcaseCards) in flex column with zig-zag (`align-self: flex-start/flex-end`)
- Card width: `clamp(280px, 36vw, 440px)`
- Cards use Framer Motion `cardVariants` for entrance, `expandVariants` for expand/collapse
- Scroll auto-expand at 30% viewport threshold, multi-open (never auto-close)
- Manual click override pauses auto-open for 2s
- Bottom padding: `calc(35vh + 550px)` — reserves space for last card expansion to prevent layout shift
- Below 1024px: character hidden, cards stack vertically centered

### Hero Intro Animation (heroIntro.js)
- 0-1500ms: Red screen hold (background hidden via clip-path)
- 1500ms: Bar sweeps RIGHT→LEFT (1s), reveals background
- 2600ms: Bar resets left, sweeps LEFT→RIGHT (1s), reveals hands
- 3700ms: CREATIVE wipes left→right
- 4200ms: Star reveals
- 4400ms: DEVELOPER wipes left→right
- 4900ms: Name + buttons stagger in
- 3500ms: Marquee clip-path reveal (bottom→top)
- 4200ms: Complete
- **Reload behavior:** `index.html` has inline `<script>` that sets `history.scrollRestoration = 'manual'` and `window.scrollTo(0,0)` — always returns to hero on reload

### Marquee Banner
- **Lives in App.jsx** (not Hero) — between hero snap-section and About scroll-spacer
- **CSS `position: sticky; top: 15px`** — browser-native, zero lag at any scroll speed
- **Scoped to `.hero-marquee-wrap`** (contains Hero + marquee + About spacer + About section) — sticks through About, scrolls away when About ends
- `marqueeRef` created in App.jsx, passed to Hero as prop for intro animation
- Text: two `<span>` elements each containing the full role list repeated twice (~2700px per span)
- Animation: `translateX(-50%)` over `36s linear infinite` — seamless loop, no gap
- Height: 68px, z-index: 100, black background, text color: `var(--color-bg)`

### Section Wipe Animation Pattern
All sections (About2, Contact, Skills, Projects) use the same pattern:
- IntersectionObserver triggers `revealed` class at ~5-15% threshold
- CSS classes: `__wipe-lr` (left→right), `__wipe-bt` (bottom→top)
- Easing: `cubic-bezier(0.65, 0, 0.35, 1)` for L→R, `cubic-bezier(0.25, 0.46, 0.45, 0.94)` for B→T
- Staggered `transition-delay` values per element

### Hero Section Z-Index Stacking
- Background layer: z-index 0 (inside `hero__fixed-layer`)
- Logo/text: `calc(var(--z-content) + 1)` = 4
- Hands: `calc(var(--z-content) + 2)` = 5 (placed AFTER logo in DOM, outside `hero__fixed-layer`)

### Hands Centering
- Vertically centered via `top: 50%; transform: translateY(-50%)` for all viewports

## Design Inspiration
- **wodniack.dev**: Hero intro animation (dual bar sweep, staggered clip-path reveals)
- **Howard Lee (howardle)**: Seamless continuous scrolling, parallax layers, color blocking between sections, card-based layouts, smooth section-to-section flow

### Experience Section
- **Scroll-driven auto-expand:** Groups open at 45% viewport threshold via `getBoundingClientRect().top`, multi-open (never auto-close)
- **Manual click toggle** with 2s pause on scroll auto-expand
- **Company button:** Black sweep via `::after` clip-path on hover AND scroll-activated (`.experience__group--open`)
- **Detail panel:** Curtain wipe reveal, `position: fixed`, bounds calculated dynamically from section rect via JS inline styles
- **Scroll lock:** `lockScroll()` freezes page via `document.body { position: fixed }`, `unlockScroll()` restores with `behavior: 'instant'`
- **Face image** (`/public/face.png`, cracked marble David bust): absolute container in left 36% area, sticky inner at `top: 22rem`, `width: clamp(180px, 20vw, 320px)`, hidden below 1024px
- **Divider:** 15px black bar at `left: 36%`, content pushed right with `margin-left: auto; margin-right: 15%`
- Padding: `6rem 2rem 20vh`

### Projects Section
- Black/red theme (matches site), scroll-driven stacked card deck
- `position: sticky` container with left list + right card deck
- Cards: black bg, white text, `#111` image areas

### Scroll Spacers
- Between all sections with titles (About, Experience, Projects)
- `40vh` height, red bg, `15px` black top/bottom borders
- About spacer: `.scroll-spacer--no-top-border` (no top border, marquee sits above)
- Responsive: borders scale down at breakpoints (10px < 1024px, 8px < 480px)

### scrollManager.js
- Locks: `document.body.style.position = 'fixed'` + saves `window.scrollY`
- Unlocks: restores body styles + `window.scrollTo({ top: saved, behavior: 'instant' })`
- Counter-based: multiple callers can lock independently, only unlocks when all release
- `forceUnlock()` for cleanup on unmount

## Known Issues
- "Bad delay" on section clip-path reveals: FIXED 2026-07-16 (earlier IO rootMargins, 0.55s wipes with cubic-bezier(0.22,1,0.36,1), tighter staggers)

### App.jsx DOM Structure
```
.app
  Cursor
  SideNav
  .page-inner
    .hero-marquee-wrap              ← sticky scoping wrapper
      .snap-section (Hero)
      .hero__marquee-strip          ← position: sticky; top: 15px
      .scroll-spacer--no-top-border (About title)
      .snap-section--about (About)
    .scroll-spacer (Experience title)
    .snap-section--experience (Experience)
    .scroll-spacer (Projects title)
    .snap-section--projects (Projects)
    .scroll-spacer (Achievements title)
    .snap-section--achievements (Achievements, placeholder data in src/data/achievements.js)
    .scroll-spacer (Testimonials title)
    .snap-section--testimonials (Testimonials, placeholder data in src/data/testimonials.js)
    .scroll-spacer (Contact title)
    .snap-section--contact (Contact)
```

## Ghost Blog Retheme (`ghost-liebling-master/`)
Liebling Ghost theme being restyled to match portfolio-main portfolio UI/design exactly. See `GHOST_BLOG_RETHEME_PLAN.md` for full plan.

### Constraints
- **No build pipeline** — All changes go in compiled CSS (`assets/css/app.css`) or inline in `default.hbs`
- **Fonts via CDN only** — Google Fonts `<link>` tags, no local font files
- **Theme uploaded as .zip** — `npx bestzip "../ghost-liebling.zip" .` from theme dir, upload via Ghost Admin
- **Docker dev:** `docker run -d --name ghost-local -p 2368:2368 -v "D:/Projects/Portfolio/ghost-liebling-master:/var/lib/ghost/content/themes/liebling" -e NODE_ENV=development -e url=http://localhost:2368 ghost:5`

### Architecture
- **All custom CSS/JS lives in `default.hbs`** inline `<style>` and `<script>` blocks (not in SCSS source files)
- **Navbar:** `partials/header.hbs` — horizontal bar, fixed `top: 15px; left: 15px; right: 15px`, Website btn + theme toggle (left), Ghost nav links in center red strip, Hire Me + QR (right)
- **Theme variables:** `--nav-bg`, `--nav-border`, `--nav-text`, `--nav-wipe`, `--nav-text-inv`, `--nav-btn-bg` — navbar colors flip with `[data-theme]`
- **Frame border:** `body::before` top/left/right only (no bottom), 15px/10px/8px responsive
- **SideNav:** `.p-sidenav` fixed right 15px, red 8×5px scroll indicator, draggable
- **Page wipe:** `.p-page-wipe` black curtain for external navigation (Website button → gagancm.me)
- **Browser scrollbar hidden** — only custom SideNav indicator

### Completed Phases (2026-03-26)
- Phase 0: Fonts (Barlow + Barlow Condensed + Covered By Your Grace)
- Phase 1: Colors (light=red, dark=#111, light as default)
- Phase 2: Frame border + SideNav + page wipe
- Phase 3: Navbar (horizontal bar with portfolio-main button specs)
- Phase 4: Sticky marquee (home page only, below navbar)
- Phase 5: Hero restyle (red bg, clip-path wipe, subscribe button hover)
- Phase 6: Custom home grid — featured slider + post cards with black wipe hover
- Phase 7: Scroll-triggered wipe reveals (IntersectionObserver)
- Phase 8: Post page typography (Barlow Condensed headings, Barlow body)
- Phase 9: Footer restyle (black bg, red border-top)
- Phase 10: Search modal (dark overlay, red-bordered input)
- Phase 11: Dark mode (fully wired)
- Phase 12: Responsive breakpoints (480/768/1024/1440)
- Phase 13: Featured slider with prev/next arrows

### Critical Ghost Theme Gotchas
- **Remove `js-header` class** from `<header>` — Liebling's headroom.js hides it on scroll
- **Use `{{#foreach @site.navigation}}`** not `{{#foreach navigation}}` in custom partials
- **Use `{{url absolute="true"}}`** inside navigation foreach for proper links
- Navbar top padding: `14px` (not 15px) to close sub-pixel gap with frame border

## Key Directories
```
ghost-liebling-master/          # Ghost blog theme (Liebling, being restyled)
├── default.hbs                 # Main template — all custom CSS/JS inline here
├── partials/header.hbs         # Custom navbar (horizontal bar)
├── assets/css/app.css          # Compiled CSS (minified, font-family replaced)
├── assets/images/qr-email.svg  # QR code copied from portfolio-main
└── package.json                # Theme config (unused custom settings removed)

portfolio-main/
├── src/
│   ├── lib/heroIntro.js          # Hero intro animation orchestrator
│   ├── lib/scrollManager.js      # Body scroll lock (position:fixed pattern)
│   ├── sections/Hero/            # Hero section (main landing)
│   ├── sections/About/           # About section (grid layout, sticky character + zig-zag cards)
│   ├── sections/Contact/         # Contact section
│   ├── sections/Achievements/    # Achievements (award card, stat tiles, key decisions; data in src/data/achievements.js)
│   ├── sections/Testimonials/    # Testimonials (quote card grid; data in src/data/testimonials.js)
│   ├── sections/Projects/        # Projects deck (scroll-reveal stacked cards, black/red theme)
│   ├── sections/Experience/      # Experience scroll-driven accordion + curtain wipe detail panel + face.png
│   ├── sections/DesignPage/      # Design showcase page
│   └── components/               # Shared components (Cursor, SideNav, ThemeToggle, etc.)
├── public/                       # Static assets (hand.png, face.png, about-character.png, icons)
└── index.html                    # Includes scroll-to-top script for reload behavior
```

## Session notes

- **2026-03-23**: Duplicated `portfolio-main` to sibling folder `About-Section` (full project copy excluding `node_modules` and `.git`). Run `npm install` inside `About-Section` before dev/build.
- **2026-03-23** (`About-Section` only): App trimmed to `scroll-spacer` (About title) + `About` section; Hero, Experience, PageWipe, and DesignPage shell removed. SideNav tracks `page-top` + `about` only.
- **2026-03-23** (`About-Section`): About character uses JS `top` (not `bottom:0`): top edge tracks `#about-card-profile` at start of about scroll, eases to viewport bottom-left by end of section; avoids covering scroll spacer. First card has `id="about-card-profile"`.
- **2026-03-23** (`About-Section`): Character position clamps so lerp cannot sit above profile card while card top is relevant; delayed blend `p` range; `CARD_TOP_ALIGN_NUDGE` for hair vs card edge.
- **2026-03-23** (`About-Section`): About layout split into `about__layout` grid — `about__col--character` (~28% / sticky) with illustration only, `about__col--cards` with all cards as `about__card--track` (right-aligned stack). Fixed character overlay removed from `App.jsx`.
- **2026-03-24**: Rewrote `scrollManager.js` — locks body via `position: fixed` instead of snap container overflow. Unlock uses `behavior: 'instant'` to prevent visible scroll jump.
- **2026-03-24**: Added `history.scrollRestoration = 'manual'` + `scrollTo(0,0)` in `index.html` — reload always returns to hero, no mid-page animation jitter.
- **2026-03-24**: Moved marquee from Hero.jsx to App.jsx as `position: sticky; top: 15px`. Scoped within `.hero-marquee-wrap` (Hero + About spacer + About). Scrolls away when About section ends. Zero lag at any scroll speed.
- **2026-03-24**: Marquee text doubled per span (~2700px each), two spans total, animation `36s` for same speed. Seamless loop, no gap.
- **2026-03-24**: About scroll spacer: added `.scroll-spacer--no-top-border` — marquee sits seamlessly above it.
- **2026-03-24**: About `.about__clip` padding-bottom increased to `calc(35vh + 550px)` — reserves space for last card expansion, prevents layout shift.
- **2026-03-24**: Experience bottom padding reduced from `60vh` to `20vh`.
- **2026-03-24**: Added `face.png` (cracked marble David bust) to Experience section left side. Absolute container in left 36%, sticky inner at `top: 22rem`, `clamp(180px, 20vw, 320px)` width. Hidden below 1024px.
- **2026-03-24**: Removed hardcoded `top: 15px` from Experience detail panel responsive breakpoint — fully JS-controlled bounds.
- **2026-03-25**: Started Ghost blog retheme (`ghost-liebling-master`). Completed Phases 0-3: fonts (Barlow via Google Fonts CDN), color system (light=red/dark=#111 with navbar CSS variables), frame border (top/left/right only, no bottom), SideNav scroll indicator, page wipe overlay, and full navbar rewrite (horizontal bar with Website+toggle left, Ghost nav links center, Hire Me+QR right). All CSS/JS inline in `default.hbs`. Theme uploaded as zip to Ghost.
- **2026-03-25–26**: Ghost retheme Phases 4-7 + 13: Sticky marquee (home only, `top: 114px`), hero restyle (red bg, clip-path wipe reveal, subscribe button hover), custom home grid layout (`p-home-grid` — featured slider left + post card right, 3-col grid below), featured slider with prev/next arrows, wipe reveals via IntersectionObserver, active nav indicator (8×5px bob animation). **Key fixes:** removed `js-header` class (headroom.js was hiding navbar), changed `{{#foreach navigation}}` → `{{#foreach @site.navigation}}` (bare `navigation` only works inside Ghost's `{{navigation}}` helper), navbar padding `14px` top to close sub-pixel gap with frame border.
