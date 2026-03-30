# Portfolio V1 — Master Plan & Architecture Document

---

## 1. PROJECT OVERVIEW

**Stack:** React + Vite, Framer Motion, plain CSS  
**Goal:** Editorial-style portfolio inspired by wodniack.dev  
**Design system:** 15px black border frame, Barlow Condensed typography, #F40C3F red background, sharp rectangular elements, clip-path wipe transitions everywhere  
**Live sections:** Hero → About → Experience (Contact + Projects commented out pending content)

---

## 2. DESIGN SYSTEM (LOCKED — DO NOT CHANGE)

### Core tokens (variables.css)
```
--color-bg: #F40C3F
--font-condensed: 'Barlow Condensed'
--border-hard: 2px solid #000
--z-content: 10
```

### The Wipe Transition (our signature animation)
Used everywhere: hover states, page reveals, intro sequence  
**Mechanic:** `clip-path: inset(0 100% 0 0)` → `inset(0 0% 0 0)` = left-to-right reveal  
**Inverted version:** Two layers — base layer + inverted color layer, both use same clip-path timing so text/icon "flips" as the line passes  
**Named:** "clip-path wipe" or "wipe transition"  

### The 15px Bar → Divider mechanic (hero intro)
A 15px black bar sweeps from left edge of character panel (36% of viewport) → stops at right edge → real 1px divider appears → bar disappears. Creates illusion that the moving line "becomes" the permanent divider.

### Layout
- Fixed 15px border frame (CSS `::before` on `.app`)
- `snap-container` has `padding: 15px` both sides, `box-sizing: border-box`
- `hero__fixed-layer`: `position: fixed`, `left: 15px, right: 15px` — so width = `vw - 30px`
- Middle divider: `left: 36%` of hero section = same as `36%` of fixed layer (both `vw - 30px`)
- `hero__char-wipe-panel`: `width: calc(36% + 2px)` — 2px overshoot prevents gap during bar sweep

---

## 3. CURRENT FILE STRUCTURE

```
src/
├── App.jsx                    # Scroll container, section wipe transitions
├── App.css                    # Frame border, snap container, section wipe classes
├── ThemeContext.jsx            # Theme provider (unused currently)
├── variables.css              # Design tokens
├── main.jsx                   # React entry
├── index.css                  # Base resets
│
├── lib/                       # ← PLANNED: plain JS modules (not yet implemented)
│   └── heroIntro.js           # (partial — was being created when plan was written)
│
├── sections/
│   ├── Hero/
│   │   ├── Hero.jsx           # Hero section — character, logo, blog/theme/hire buttons
│   │   └── Hero.css           # All hero styles including wipe panel, bar, marquee
│   ├── About/
│   │   ├── About.jsx          # 6 cards with Framer Motion scroll entrance + expand
│   │   └── About.css
│   ├── Experience/
│   │   ├── Experience.jsx     # Accordion groups + detail panel with wipe transition
│   │   └── Experience.css
│   ├── About2/                # (unused/legacy)
│   ├── Contact/               # (commented out in App.jsx)
│   ├── Projects/              # (commented out in App.jsx)
│   ├── Skills/                # (unused)
│   └── DesignPage/            # Design portfolio overlay
│
└── components/
    ├── Cursor/                # Black dot cursor
    ├── SideNav/               # Right-edge scroll indicator
    ├── PageWipe/              # Full-screen wipe for blog/hire-me navigation
    ├── ThemeToggle/           # (unused — theme toggle is inline in Hero)
    └── LoadingScreen/         # (unused)
```

---

## 4. PROBLEMS ENCOUNTERED & SOLUTIONS

### PROBLEM 1: Page stuck between Hero and About sections
**Root cause (multiple layers):**
- `App.jsx` section wipe sets `snap.style.overflow = 'hidden'` and clears it after 1400ms
- `Hero.jsx` intro ALSO set `snap.style.overflow = 'hidden'` with a separate counter system
- These two raced each other — one would clear it while the other still needed it locked
- A complex `window.__scrollLockCount` counter was added to try to synchronize them — this introduced more bugs

**Solution:**
- COMPLETELY REMOVED scroll locking from Hero intro. The intro is purely visual, there is no reason to block scrolling
- App.jsx `lockScroll`/`unlockScroll` are now simple direct `overflow` toggles — no counter needed
- Hero just runs its animation; user can scroll whenever they want

**Current status:** ✅ Fixed — page no longer gets stuck

---

### PROBLEM 2: Hero intro not playing on reload
**Root cause (multiple iterations):**

**Iteration 1 — sessionStorage flag:**
Used `sessionStorage.getItem('heroIntroDone')` to skip intro. Problem: `beforeunload` to clear it wasn't reliable across browsers, so the flag persisted and intro never played on reload.

**Iteration 2 — module-level `introHasPlayed` flag:**
Used `let introHasPlayed = false` at module scope. Problem: React StrictMode runs `useEffect` twice (mount → cleanup → mount). First mount sets `introHasPlayed = true`, cleanup fires, second mount sees `true` → calls `showAll()` → everything instantly visible, no animation.

**Iteration 3 — `showAll()` in cleanup:**
Called `showAll()` in cleanup so StrictMode's second mount starts with visible elements and runs intro. Problem: elements already visible on second mount, so the intro ran but you couldn't see it (elements went from visible → hidden → visible again with a flash).

**Iteration 4 — `cancelled` flag (CURRENT):**
```js
let cancelled = false
// ... all timer callbacks check: if (cancelled) return
return () => { cancelled = true; timers.forEach(clearTimeout) }
```
StrictMode first mount: starts timers. Cleanup: `cancelled = true`, timers cleared. Second mount: `cancelled = false` (new closure), fresh start. sessionStorage only used for "scrolled away" skip (back-navigation), not for "intro already played".

**Current status:** ✅ Works on reload, ✅ skips on back-navigation

---

### PROBLEM 3: Gap visible between bar right edge and middle divider during sweep
**Root cause:**
`hero__char-wipe-panel` was exactly `width: 36%`. The bar sweeps inside this panel with `overflow: hidden`. The divider sits at `left: 36%` of the hero section. During the sweep, the area between the bar's right edge and the divider was the red background showing through.

**Solution:**
- `hero__char-wipe-panel` width changed to `calc(36% + 2px)` — 2px overshoot clips the gap
- Bar stops at `translateX(panelW - 15)` — bar's right edge lands exactly at panel's right edge (= divider position)
- Divider appears at 1070ms (20ms before bar finishes at 1100ms) — seamless visual swap

**Current status:** ✅ Fixed

---

### PROBLEM 4: Banner (marquee) visible before its intro transition
**Iterations:**
1. `visibility: hidden` in CSS → JS sets `visibility: visible` — Problem: `showAll()` in StrictMode cleanup set it visible on first mount, so it was visible on second mount before animation played
2. `transform: translateY(100%)` in CSS → Problem: scroll handler's `position: fixed` + `top` calculation conflicted with the translateY, pushing banner to wrong position
3. `opacity: 0` + `pointer-events: none` in CSS (CURRENT) → JS sets `opacity: 1` — no layout interference, scroll handler just overrides opacity when taking over

**Current status:** ✅ Fixed

---

### PROBLEM 5: Banner position wrong after intro
**Root cause:**
`topPos = vh - 68 - scrollY + 15` — the `+ 15` was adding an extra 15px offset.

**Final formula:** `topPos = Math.max(15, vh - 68 - scrollY)`

At `scrollY=0`: `topPos = vh - 68` — places the 68px strip so its top edge is at `vh - 68`, meaning its bottom edge is at `vh`. Exactly flush with bottom of viewport.

**Current status:** ✅ Fixed

---

### PROBLEM 6: About section cards not smooth
**Solution:** Replaced scroll-driven `translateY` entrance with Framer Motion `IntersectionObserver`-based entrance. Cards animate from `y: 100%` when they enter viewport. Expand/collapse uses `AnimatePresence` with `height: auto`. Content items (tags, bars, links) stagger in.

**Current status:** ✅ Implemented with Framer Motion

---

### PROBLEM 7: Experience detail panel — wrong wipe direction
**Multiple iterations of confusion between:**
- `clip-path` approach (what direction is "in" vs "out")
- `translateX` approach (bar moves, content revealed behind)

**Final mechanic:**
- 15px black bar starts off left edge, sweeps right across the panel
- Content uses `clip-path` with same duration/easing as bar's `translateX`
- Bar's `translateX` and content's `clip-path` are perfectly synced so content only appears where bar has already passed
- BACK button: bar comes from right, sweeps left

**Current status:** ✅ Working

---

### PROBLEM 8: Experience detail scroll interfering with main scroll
When detail panel open, user could scroll main page. Fixed by setting `snap-container` `overflow: hidden` on open, restoring on close (Experience.jsx owns this, not App.jsx).

**Current status:** ✅ Fixed

---

## 5. THE CORE ARCHITECTURAL PROBLEM (NOT YET FIXED)

### The real issue
Currently Hero.jsx does things it shouldn't:
- Uses `document.querySelector('.hero__divider')` — querying outside its own refs
- Uses `document.querySelector('.hero__marquee-strip')` — same problem
- Uses `sessionStorage` as cross-render shared state
- Has intro animation logic inside `useEffect` which is fundamentally wrong for a one-shot page intro

### Why this causes bugs
React StrictMode deliberately runs `useEffect` twice to catch side effects. Any one-shot animation in `useEffect` will always fight StrictMode. The current `cancelled` flag workaround works but is fragile.

### The correct architecture (PLANNED — NOT YET IMPLEMENTED)

```
src/lib/
├── heroIntro.js       # Plain JS module — runs once on import, never re-runs
│                      # Owns ALL hero intro DOM mutations
│                      # StrictMode cannot touch it (outside React lifecycle)
│                      # Exports: initHeroIntro(refs), skipHeroIntro(refs)
│
├── scrollManager.js   # Single owner of snap-container overflow
│                      # Exports: lockScroll(), unlockScroll()
│                      # Both App.jsx and Experience.jsx use this — no more races
│
└── sectionTransition.js  # Owns the about→experience wipe
                          # Extracted from App.jsx useEffect
```

**Hero.jsx becomes:**
- Pure render component — just JSX + refs
- Calls `heroIntro.initHeroIntro(refs)` once
- No `document.querySelector` anywhere — all DOM via refs
- No sessionStorage
- No setTimeout inside useEffect

**App.jsx becomes:**
- Just layout + scroll listener
- Uses `scrollManager.js` for overflow
- Calls `sectionTransition.js` for wipe

---

## 6. CURRENT WORKING STATE (what works right now)

### Hero Section ✅
- Bar sweep left→right on load, becomes middle divider
- BLOG, theme toggle, HIRE ME+QR wipe top→bottom simultaneously  
- Marquee fades in at same time
- CREATIVE ✦ DEVELOPER + Gagan CM reveal bottom→top simultaneously
- All animations skip instantly on back-navigation (sessionStorage)
- Intro plays correctly on every reload (cancelled flag pattern)
- Eye tracks mouse

### About Section ✅
- 6 cards: Identity, Design Skills, Dev Stack, Education, What I Do, Connect
- Framer Motion entrance (y: 100% → 0 when entering viewport)
- Framer Motion expand/collapse with AnimatePresence
- Staggered content reveals (tags, skill bars, links, education items)
- Auto-opens cards as user scrolls past threshold

### Experience Section ✅
- Accordion groups (Conifer, Adobe, Accenture×3, Self-employed×2, Basicfirst, Carve, Decibels)
- All company buttons + cards have wipe hover transition
- VIEW DETAILS → 15px bar wipes left→right, reveals detail panel
- Detail panel shows ALL roles for a company (Accenture shows 3 roles)
- Framer Motion staggers company name, roles, bullet points
- BACK → bar wipes left, panel closes
- Main scroll locked while detail open
- Detail panel is `position: fixed` starting at middle divider

### Navigation ✅
- PageWipe component: full-screen black wipe for blog click (→ overgeared.me) and hire me click (→ contact section)
- Section wipe: black curtain bottom→top when scrolling from about→experience, reverse on scroll back
- SideNav: right-edge scroll indicator

### Design Details ✅
- All wipe hover transitions (15px black sweeps left→right, inverted colors revealed)
- Wipe hover on: company buttons, experience cards, VIEW DETAILS button, BACK button, blog box, theme box, hire me+QR card
- 15px border frame on all sides
- Barlow Condensed for all headings
- Sharp rectangular everything — no rounded corners, no shadows

---

## 7. KNOWN REMAINING ISSUES

1. **Hero intro fragile** — current `cancelled` flag workaround works but the underlying architecture (animation in useEffect) is wrong. Needs refactor to `src/lib/heroIntro.js`

2. **Gap between bar and divider** — mostly fixed with `calc(36% + 2px)` but may still appear on certain viewport sizes. Needs pixel-perfect testing.

3. **Contact + Projects sections** — commented out in App.jsx, content not ready

4. **SideNav** — exists but may not correctly track all sections after architecture changes

5. **ThemeToggle** — component exists in `/components/ThemeToggle` but is unused; theme toggle button in hero currently does nothing (placeholder)

6. **LoadingScreen** — component exists but unused

7. **Dark theme** — CSS classes exist in App.css for dark theme but ThemeContext is not wired up

8. **Marquee strip collision** — when scroll handler takes over marquee positioning (sets `position: fixed`), the original `position: absolute` in CSS is overridden. If marquee ref is stale or scroll doesn't fire, marquee can get stuck. Needs a fallback.

---

## 8. NEXT STEPS (IN PRIORITY ORDER)

### Priority 1 — Architecture refactor ✅ DONE
```
1. ✅ Created src/lib/heroIntro.js
   - Plain JS module, _hasRun flag lives outside React
   - StrictMode-safe: no cancelled flags needed
   - Exports: runHeroIntro(refs), skipHeroIntro(refs)
   - import.meta.hot.dispose() resets flag on Vite HMR
   - Navigation Timing API clears stale sessionStorage on real reloads

2. ✅ Created src/lib/scrollManager.js
   - Single source of truth for snap-container overflow
   - lockScroll() / unlockScroll() with a counter (safe for multiple callers)
   - App.jsx + Experience.jsx both use this — no more races

3. ✅ Refactored Hero.jsx
   - All document.querySelector removed — divider + marquee use proper refs
   - Intro useEffect is now ~15 lines (just builds refs object + calls heroIntro)
   - sessionStorage logic correct: cleared on reload, preserved for back-nav

4. ✅ Refactored App.jsx + Experience.jsx
   - Both import lockScroll/unlockScroll from scrollManager
   - initScrollManager(snapRef.current) called once on mount
```

### Priority 2 — Complete sections
```
5. Build Contact section
6. Build Projects section  
7. Wire up ThemeContext + dark mode
```

### Priority 3 — Polish
```
8. Test all wipe transitions across viewport sizes
9. Fix any remaining marquee position issues
10. Add more Framer Motion to Experience section list view
11. Mobile responsive pass
```

---

## 9. WIPE TRANSITION REFERENCE (use this every time)

### Left-to-right reveal (standard)
```css
/* Starting state (hidden) */
clip-path: inset(0 100% 0 0);

/* Revealed state */
clip-path: inset(0 0% 0 0);

/* Transition */
transition: clip-path 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
```

### Top-to-bottom reveal (top elements)
```css
clip-path: inset(0 0 100% 0); /* hidden */
clip-path: inset(0 0 0% 0);   /* revealed */
```

### Bottom-to-top reveal (CREATIVE, DEVELOPER, Gagan CM)
```css
clip-path: inset(100% 0 0 0); /* hidden */
clip-path: inset(0% 0 0 0);   /* revealed */
```

### Inverted color wipe (hover effect)
Two elements stacked: normal color + inverted color. Both use clip-path on the inverted element:
```css
/* Inverted element starts hidden */
.element-inverted { clip-path: inset(0 100% 0 0); transition: clip-path 0.3s ease; }
/* On hover, wipe reveals it */
.parent:hover .element-inverted { clip-path: inset(0 0% 0 0); }
```

### 15px bar sweep (Experience detail, Hero intro)
```js
// Bar starts off-screen left
bar.style.transform = 'translateX(-15px)'

// Sweep right (past panel width)
bar.style.transition = 'transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
bar.style.transform = `translateX(${panelWidth}px)`

// Content reveals in sync using clip-path
content.style.transition = 'clip-path 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
content.style.clipPath = 'inset(0 0% 0 0)'
```

---

## 10. KEY MEASUREMENTS

| Element | Value |
|---|---|
| Frame border | 15px all sides |
| Middle divider position | left: 36% |
| Middle divider width | 1px |
| Wipe bar width | 15px |
| Character panel width | calc(36% + 2px) |
| Marquee height | 68px |
| snap-container padding | 15px each side |
| Hero fixed layer | left: 15px, right: 15px |
| Blog/theme box | 46px × 100px, scale(0.92) |
| Hire card | 140px × 100px, scale(0.92) |
| Card gap (About) | 20px |
| Card top offset (About) | 91px (68+15+8) |

---

## 11. FRAMER MOTION PATTERNS USED

### Card entrance (About)
```jsx
<motion.div
  initial={{ y: '100%', opacity: 0 }}
  animate={visible ? { y: 0, opacity: 1 } : { y: '100%', opacity: 0 }}
  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
/>
```

### Accordion expand
```jsx
<AnimatePresence initial={false}>
  {open && (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    />
  )}
</AnimatePresence>
```

### Stagger children
```jsx
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
  transition={{ delay: 0.1 + index * 0.07, duration: 0.35 }}
/>
```

---

## 12. BLOG NOTE

Blog is hosted on separate domain: **overgeared.me**  
Blog button wipe uses `#111111` as the temporary overlay color (not transparent) because the actual blog page can't be shown underneath (cross-domain).  
**Future:** When blog moves to same domain/subdomain, replace `#111111` with `transparent` so the actual blog page is revealed beneath the wipe.

---

*Last updated: February 2026*
*Project: Version 1 — Editorial Portfolio*
*Developer: Gagan CM*
