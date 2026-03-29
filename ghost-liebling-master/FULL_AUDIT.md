# Ghost Liebling Retheme — Complete Audit

**Date:** 2026-03-26
**Reference:** Version2 portfolio (source of truth)
**Scope:** `default.hbs`, `partials/header.hbs`, `index.hbs`, `post.hbs`, `assets/css/app.css`, compiled JS

---

## Table of Contents

1. [Critical Bugs](#1-critical-bugs)
2. [Dark Mode Failures](#2-dark-mode-failures)
3. [Hardcoded Colors](#3-hardcoded-colors)
4. [Liebling Legacy Conflicts](#4-liebling-legacy-conflicts)
5. [UI Inconsistencies vs Version2](#5-ui-inconsistencies-vs-version2)
6. [Remaining Liebling Defaults (app.css)](#6-remaining-liebling-defaults-appcss)
7. [Dead Code](#7-dead-code)
8. [Accessibility](#8-accessibility)
9. [Recommended Variable System](#9-recommended-variable-system)
10. [Fix Priority Order](#10-fix-priority-order)

---

## 1. Critical Bugs

### BUG-01: Mobile menu completely broken
**File:** `default.hbs` inline CSS
**Problem:** `.p-header .m-menu { display: none !important }` hides the menu globally. When `app.js` adds `.opened` class, it sets `opacity: 1; visibility: visible` — but `display: none` wins. The slide-out mobile menu never appears.
**Fix:** Change to `visibility: hidden; opacity: 0` instead of `display: none`, or scope it: `.p-header .m-menu:not(.opened) { display: none }`

### BUG-02: `js-header` class still on `<header>`
**File:** `partials/header.hbs` line 5
**Problem:** Liebling's compiled `app.js` initializes Headroom.js on `.js-header`, which auto-hides/shows the navbar on scroll. CSS patches over it (`transform: none !important`), but Headroom still runs — wasting runtime and firing events.
**Fix:** Remove `js-header` from the `<header>` class list.

### BUG-03: Search API null key → 401 error
**File:** `default.hbs` inline JS (~line 3159)
**Problem:** When `ghostSearchApiKey` is undefined/null, the search fallback uses `'/ghost/api/content/posts/?key=' + key` which becomes `?key=null` → 401 error from Ghost API.
**Fix:** Guard with `if (!key) return;` or show "search unavailable" message.

### BUG-04: SideNav + PageWipe z-index collision
**File:** `default.hbs` inline CSS
**Problem:** Both `.p-sidenav` and `.p-page-wipe` use `z-index: 999999`. SideNav renders on top of the page wipe animation (DOM order). The page wipe curtain should fully cover the screen.
**Fix:** Set `.p-page-wipe { z-index: 9999999 }` (higher than SideNav).

### BUG-05: Double animations on elements
**File:** `index.hbs`, `post.hbs`, `hero.hbs`
**Problem:** Original Liebling `data-animate="fade-down/fade-up/fade"` attributes still exist on elements. These trigger Liebling's CSS fade animations AND your IntersectionObserver wipe reveals = two animations at once.
**Fix:** Remove all `data-animate` attributes from templates, or add CSS: `[data-animate] { animation: none !important; opacity: 1 !important; }`

---

## 2. Dark Mode Failures

### DM-01: Card text invisible on dark backgrounds
All card sections use hardcoded `rgba(0,0,0,...)` colors that disappear on dark theme:

| Selector | Property | Value | Problem |
|----------|----------|-------|---------|
| `.p-featured-card__meta` | `color` | `rgba(0,0,0,0.5)` | Invisible on dark bg |
| `.p-featured-card__number` | `color` | `rgba(0,0,0,0.2)` | Invisible on dark bg |
| `.p-featured-card__excerpt` | `color` | `rgba(0,0,0,0.6)` | Invisible on dark bg |
| `.p-featured-card__image` | `background` | `rgba(0,0,0,0.06)` | No visible placeholder |
| `.p-featured-card__image` | `border-bottom` | `rgba(0,0,0,0.08)` | Invisible border |
| `.p-featured-card__tag` | `background` | `rgba(0,0,0,0.08)` | Invisible tag bg |
| `.p-featured-card__placeholder` | `color` | `rgba(0,0,0,0.3)` | Invisible text |
| `.p-post-card__tag` | `background` | `rgba(0,0,0,0.08)` | Invisible tag bg |
| `.p-post-card__date` | `color` | `rgba(0,0,0,0.4)` | Invisible text |
| `.p-post-card__excerpt` | `color` | `rgba(0,0,0,0.5)` | Invisible text |
| `.p-post-card__footer` | `color` | `rgba(0,0,0,0.4)` | Invisible text |
| `.p-tag-card__desc` | `color` | `rgba(0,0,0,0.5)` | Invisible text |
| `.p-tag-card__footer` | `border-top` | `rgba(0,0,0,0.08)` | Invisible border |
| `.m-article-card__tag` | `color` | `rgba(0,0,0,0.4)` | Invisible text |
| `.m-article-card__tag` | `border` | `rgba(0,0,0,0.15)` | Invisible border |
| `.m-article-card__title` | `color` | `#000` | Invisible on dark bg |
| `.m-article-card__timestamp` | `color` | `rgba(0,0,0,0.3)` | Invisible text |
| `.m-article-card__info-link::after` | `color` | `rgba(0,0,0,0.3)` | Invisible arrow |
| `.m-article-card` | `border` | `2px solid #000` | Invisible border |
| `.m-article-card__picture` | `border-bottom` | `rgba(0,0,0,0.08)` | Invisible border |

### DM-02: Hover inversion colors assume black wipe
Hover states flip text to `rgba(255,255,255,...)` assuming wipe overlay is always black. In dark mode the wipe is `--nav-wipe: #fff`, so inverted text should be `rgba(0,0,0,...)`.

| Selector | Current hover color | Dark mode problem |
|----------|-------------------|-------------------|
| `.p-post-card:hover .p-post-card__date/excerpt/footer` | `rgba(255,255,255,0.5)` | White text on white wipe |
| `.p-featured-card:hover .p-featured-card__meta/excerpt` | `rgba(255,255,255,0.5)` | White text on white wipe |
| `.p-featured-card:hover .p-featured-card__tag` | `bg: rgba(255,255,255,0.1)` | Near-invisible on white wipe |
| `.p-post-card:hover .p-post-card__tag` | `bg: rgba(255,255,255,0.1)` | Near-invisible on white wipe |

### DM-03: Marquee — black on black
```css
.p-marquee-strip { background: #000; }
.p-marquee-track span { color: var(--background-color); }
```
Dark mode: `--background-color: #000` → black text on black background = invisible.
**Fix:** `.p-marquee-strip { background: var(--nav-text, #000); }` + `.p-marquee-track span { color: var(--nav-bg); }`

### DM-04: QR code invisible
QR SVG is black lines on transparent bg. On dark theme's `--nav-bg: #000` panel it disappears.
**Fix:** `[data-theme="dark"] .p-header__qr-img { filter: invert(1); }`

### DM-05: Hero section doesn't flip
`.m-hero { background-color: #F40C3F !important; }` — always red regardless of theme.
**Fix:** Use `var(--nav-bg)` or create hero-specific variable.

### DM-06: Subscribe button hardcoded
```css
.m-hero .m-button.filled { background: #F40C3F !important; color: #000 !important; border: 2px solid #000 !important; }
```
Doesn't flip with theme.

### DM-07: Frame border invisible
`body::before { border: 15px solid #000; }` — black frame on black background = invisible.
**Decision needed:** Intentional blend or should it use `var(--nav-text)`?

### DM-08: `.m-article-card` section all hardcoded `#000`
Card border, featured star, hover wipe, hover text — all break in dark mode on tag/author pages.

---

## 3. Hardcoded Colors

### Color Inventory (outside variable definitions)

| Color | Count | Where |
|-------|-------|-------|
| `#F40C3F` | ~66 | Hero bg, card hovers, footer border, search, subscribe, pagination, slider arrows, JS `btn.style.color` |
| `#000` | ~114 | Frame border, marquee bg, button sweeps, mobile menu, footer bg, card borders |
| `#fff` | ~44 | Hero title, avatar border, dark mode text, search text |
| `#111` | ~10 | Page wipe, card image bg, dark mode backgrounds, code blocks |
| `#333` | ~5 | Card borders, dark card borders |
| `#222` | ~2 | Dark mode inputs |
| `#d60a37` | ~2 | Gradient/accent variant |
| `#050505` | ~1 | Dark text |
| `#0c0c0c` | ~1 | Dark bg variant |
| `#0a0a0a` | ~1 | Dark bg variant |
| `#eee` | ~1 | Code block text |
| JS hardcoded | ~1 | `btn.style.color = '#F40C3F'` in script |

### Hardcoded Border Widths (no shared variable)
| Value | Locations |
|-------|-----------|
| `15px` | Frame border (body::before), footer border-top, SideNav width |
| `10px` | Frame at <1024px, footer at <1024px |
| `8px` | Frame at <480px, footer at <480px |
| `6px` | Frame at <360px (footer doesn't match — inconsistent) |

---

## 4. Liebling Legacy Conflicts

### LEG-01: Headroom.js still initializes
`app.js` line 245-266 creates `new Headroom($header[0])` on `.js-header`. CSS patches over it but JS still runs: creates DOM observers, fires pin/unpin events, adds/removes classes.

### LEG-02: Swiper.js — recommended slider dependency
Post page's recommended articles slider depends on compiled `post.js` + Swiper. If templates or class names changed, slider breaks silently.

### LEG-03: Shave.js title truncation
`app.js` truncates `.js-article-card-title` to 100px height. This may conflict with your Barlow Condensed typography sizing — titles could get clipped at wrong heights.

### LEG-04: Tippy.js tooltips
Initializes on all `.js-tooltip` elements. May conflict with custom hover wipe effects on cards. Tooltip popups appear on top of wipe animations.

### LEG-05: Medium-zoom z-index conflict
`post.js` uses medium-zoom with z-index 5 for overlay/image. Your featured slider nav arrows also use z-index 5 — zoomed images and slider arrows compete.

### LEG-06: Original dark mode checkbox listener
`app.js` line 200-212 listens for `.js-toggle-darkmode` checkbox changes. Your retheme uses `.js-toggle-darkmode-btn` (button-based). Original listener is dead code running on load.

### LEG-07: Announcement bar not accounted for
`app.js` line 268-300 handles Ghost's announcement bar positioning. Your fixed navbar at `top: 15px` doesn't accommodate it. Enabling the announcement bar in Ghost Admin will overlap your navbar.

### LEG-08: Fade animation CSS still active
Liebling's compiled `app.css` contains `[data-animate]` fade animations. Combined with your wipe reveals = double animation on elements that have both `data-animate` and `data-wipe` attributes.

### LEG-09: Original `app.js` mobile menu handler
`app.js` line 125-135 handles `.js-open-menu` / `.js-close-menu` clicks. This still runs and toggles classes, but your CSS blocks the menu from showing (BUG-01).

---

## 5. UI Inconsistencies vs Version2

### Marquee
| Property | Version2 | Ghost | Match? |
|----------|----------|-------|--------|
| `position` | `sticky` | `sticky` | OK |
| `top` | `15px` | `114px` | Different — Ghost accounts for navbar height |
| Height | `68px` | `68px` | OK |
| Background | `#000` | `#000` | OK (but not theme-aware) |
| Animation | `36s linear infinite` | `36s linear infinite` | OK |

### Frame Border
| Property | Version2 | Ghost | Match? |
|----------|----------|-------|--------|
| Width | `15px / 10px / 8px` | `15px / 10px / 8px / 6px` | Ghost adds `6px` at 360px — Version2 doesn't have this |
| Bottom | None | None | OK |
| Footer border | `1px solid rgba(0,0,0,0.15)` | `15px solid #F40C3F` | Different — Ghost is a thick red bar |

### Button Hover Timing
| Property | Version2 | Ghost | Match? |
|----------|----------|-------|--------|
| Wipe duration | `0.5s` | `0.35s` on some buttons | Mismatch |
| Wipe easing | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | Same on most, `ease` on some | Partial mismatch |

### z-index Scale
| Layer | Version2 | Ghost | Match? |
|-------|----------|-------|--------|
| Frame border | `99999` | `99999` | OK |
| Navbar | - | `99999` | OK |
| SideNav | `999999` | `999999` | OK |
| PageWipe | `9999` | `999999` | Ghost too high (and collides with SideNav) |
| Marquee | `100` | `100` | OK |
| Cursor | `9999` | N/A | Ghost has no cursor component |
| Search modal | - | `200000` | OK |
| Mobile menu | - | `200001` | OK |

### Page Wipe
| Property | Version2 | Ghost | Match? |
|----------|----------|-------|--------|
| Easing | `cubic-bezier(0.76, 0, 0.24, 1)` | Same | OK |
| Duration | `0.7s` | `0.7s` | OK |
| Background | `#111` | `#111` | OK (but not theme-aware) |

---

## 6. Remaining Liebling Defaults (app.css)

### border-radius (Version2 uses 0 everywhere)
Still active in compiled `app.css`, not all overridden:

| Selector | Value | Overridden? |
|----------|-------|-------------|
| `.m-button` | `5px` | Partially (`.filled` overridden, base not) |
| `.m-icon-button` | `50%` | Not overridden |
| `.m-article-card` | `10px` | Overridden via `!important` |
| `.m-article-card:before` | `10px` | Not explicitly overridden |
| `.m-article-card__info` | `10px` | Not explicitly overridden |
| `.m-article-card__tag` | `5px` | Overridden |
| `.m-secondary-menu li a` | `4px` | Not overridden |
| `.m-search__content` | `5px` | Likely overridden by Phase 10 |

### box-shadow (Version2 doesn't use shadows)
Still active, not all overridden:

| Selector | Overridden? |
|----------|-------------|
| `.m-button.filled` | No — still has drop shadow |
| `.m-button.primary` | No |
| `.m-icon-button.filled` | Partially (share/pagination get `none`, others don't) |
| `.m-toggle-darkmode input:focus` | No |
| `.m-submenu` | No — large blur shadow still renders |
| `.m-article-card:hover:before` | Yes — `box-shadow: none !important` |

### Gradients
- `.m-nav__right:before` has `linear-gradient` — old nav is hidden, dead code but still loaded.

### Source Sans Pro
- Not in compiled `app.css` (successfully replaced with Barlow)
- Still in source SCSS (`src/sass/common/_global.scss` line 10) — recompiling would reintroduce it

---

## 7. Dead Code

### CSS Dead Code
| Rule | Why Dead |
|------|----------|
| `.p-header__bar { background: var(--nav-bg) }` (line 237) | Immediately overwritten by `background: var(--nav-btn-bg)` (line 242) |
| `.p-featured-slider__btn + ... { border-left: 1.5px solid #F40C3F }` (line 837) | Overwritten by `border-left: none` (line 857) |
| `.p-header__btn--search` styles (lines 326-337) | No element with this class in header.hbs |
| `.p-header__nav-link` defined twice (lines 381 + 402) | Should be merged |
| All old Liebling `.m-header`, `.m-nav`, `.m-menu` styles in `app.css` | Hidden by `display: none` but still loaded/parsed |
| `.m-nav__right:before` gradient | Old nav hidden |

### JS Dead Code (in compiled app.js)
| Feature | Why Dead |
|---------|----------|
| Headroom.js init | Navbar is fixed, CSS overrides all Headroom transforms |
| Dark mode checkbox listener (`.js-toggle-darkmode`) | Retheme uses button-based `.js-toggle-darkmode-btn` |
| Submenu init (`.js-submenu-option`) | Submenu markup removed from header.hbs |
| Secondary menu Tippy (`.js-open-secondary-menu`) | Element removed |
| `toggleDesktopTopbarOverflow()` | Old nav overflow handling, not needed |

---

## 8. Accessibility

### Missing ARIA
| Element | File | Issue |
|---------|------|-------|
| Website button | `header.hbs` line 9 | No `aria-label` — navigates externally without indication |
| Theme toggle button | `header.hbs` line 17 | No `aria-label` — only SVG icons, no text for screen readers |
| Hire Me link | `header.hbs` line 69 | No `aria-label` — email address not visible |
| QR code image | `header.hbs` line 77 | Generic `alt="QR Code"` — should describe purpose |
| Featured slider | `index.hbs` | No `aria-live` region — slide changes not announced |

### Motion / Animation
| Issue | Details |
|-------|---------|
| No `prefers-reduced-motion` | Marquee `@keyframes p-marquee` and nav indicator `@keyframes nav-indicator-bob` run infinitely with no reduced-motion media query |
| Wipe animations | IntersectionObserver clip-path transitions have no reduced-motion alternative |

### Scroll / Navigation
| Issue | Details |
|-------|---------|
| No scroll indicator on mobile | SideNav hidden below 768px, browser scrollbar also hidden via `scrollbar-width: none` — mobile users have zero scroll feedback |
| Hidden scrollbar on all viewports | Custom SideNav is the only indicator, but it's just a small 8x5px dot |

### Contrast
| Issue | Details |
|-------|---------|
| Light mode low contrast | `rgba(0,0,0,0.3)` and `rgba(0,0,0,0.4)` text on red `#F40C3F` background — fails WCAG AA (needs 4.5:1, these are ~2-3:1) |
| Dark mode invisible text | All `rgba(0,0,0,...)` values disappear entirely (see DM-01) |

### Keyboard
| Issue | Details |
|-------|---------|
| Search close on Escape | Works (from original Liebling app.js) |
| Focus-visible outlines | Present (`#F40C3F` outline) — good |

---

## 9. Recommended Variable System

Replace all hardcoded values with these centralized variables:

```css
:root {
  /* Brand */
  --color-brand: #F40C3F;
  --color-brand-dark: #c00932;

  /* Core */
  --color-black: #000;
  --color-dark-bg: #111;
  --color-white: #fff;

  /* Frame */
  --frame-border-width: 15px;  /* 10px at <1024, 8px at <480 */

  /* Animation */
  --wipe-duration: 0.5s;
  --wipe-easing: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --reveal-easing: cubic-bezier(0.65, 0, 0.35, 1);
  --page-wipe-easing: cubic-bezier(0.76, 0, 0.24, 1);
}

/* Theme-aware text/border colors */
[data-theme="light"] {
  --text-primary: #000;
  --text-muted: rgba(0,0,0,0.5);
  --text-faint: rgba(0,0,0,0.3);
  --border-subtle: rgba(0,0,0,0.08);
  --border-medium: rgba(0,0,0,0.15);
  --tag-bg: rgba(0,0,0,0.08);
  --card-placeholder-bg: rgba(0,0,0,0.06);
  /* Hover (on black wipe) */
  --hover-text: #F40C3F;
  --hover-text-muted: rgba(255,255,255,0.5);
  --hover-tag-bg: rgba(255,255,255,0.1);
}

[data-theme="dark"] {
  --text-primary: #fff;
  --text-muted: rgba(255,255,255,0.5);
  --text-faint: rgba(255,255,255,0.3);
  --border-subtle: rgba(255,255,255,0.08);
  --border-medium: rgba(255,255,255,0.15);
  --tag-bg: rgba(255,255,255,0.08);
  --card-placeholder-bg: rgba(255,255,255,0.06);
  /* Hover (on white wipe) */
  --hover-text: #000;
  --hover-text-muted: rgba(0,0,0,0.5);
  --hover-tag-bg: rgba(0,0,0,0.1);
}
```

---

## 10. Fix Priority Order

### P0 — Critical (broken functionality)
1. **BUG-01:** Fix mobile menu (`display: none` → proper hide/show)
2. **BUG-02:** Remove `js-header` class from `<header>`
3. **BUG-03:** Fix search null key guard
4. **BUG-05:** Remove `data-animate` attributes or neutralize with CSS
5. **DM-01 + DM-02:** Create theme-aware CSS variables, replace all hardcoded rgba in cards

### P1 — High (dark mode broken)
6. **DM-03:** Fix marquee theme colors
7. **DM-04:** Fix QR code inversion
8. **DM-05 + DM-06:** Fix hero + subscribe button theme support
9. **DM-07:** Decide on frame border in dark mode
10. **DM-08:** Fix `.m-article-card` section for dark mode
11. **BUG-04:** Fix SideNav/PageWipe z-index collision

### P2 — Medium (Liebling leftovers + consistency)
12. **LEG-01:** Remove `js-header` class (fixes Headroom)
13. Override remaining `border-radius` in app.css (`.m-icon-button`, `.m-article-card:before`, `.m-secondary-menu li a`)
14. Override remaining `box-shadow` (`.m-button.filled`, `.m-icon-button.filled`, `.m-submenu`)
15. Fix button hover timing mismatch (`0.35s` → `0.5s`)
16. Remove 360px `6px` frame border or add matching footer rule

### P3 — Low (cleanup + polish)
17. Remove all dead CSS rules (duplicate backgrounds, unused selectors)
18. Add `prefers-reduced-motion` media queries for marquee + nav indicator
19. Add ARIA labels to header interactive elements
20. Add featured card body flex (CTA push to bottom)
21. Merge duplicate `.p-header__nav-link` rules
22. Consider removing/replacing Tippy.js if tooltips aren't used
23. Consider removing Shave.js if title truncation isn't needed with new typography

---

## Appendix: Full z-index Map

| z-index | Element | Source |
|---------|---------|--------|
| -2 | `.progress::before` | default.hbs |
| -1 | `.progress::after`, button `::after` | default.hbs |
| 1 | `.p-header__btn-wipe`, card `::after`, hero button | default.hbs |
| 2 | `.p-header__btn-text`, theme icon, card links/info | default.hbs |
| 3 | `.p-header__btn-text-inv`, icon-inv, badges, star | default.hbs |
| 4 | `.m-header` (old, hidden) | app.css |
| 5 | `.p-featured-slider__nav`, medium-zoom overlay/image | default.hbs + app.css |
| 6 | `.m-icon-button.more` | app.css |
| 10 | `.m-search.opened`, `.m-menu` (old) | app.css |
| 100 | `.p-marquee-strip`, `.m-share` | default.hbs |
| 99999 | `body::before` (frame), `.p-header` | default.hbs |
| 200000 | `.p-header.mobile-menu-opened`, `.p-search` | default.hbs |
| 200001 | `.m-menu` (mobile) | default.hbs |
| 999999 | `.p-sidenav`, `.p-page-wipe` (COLLISION) | default.hbs |

## Appendix: All Breakpoints Used

| Breakpoint | Source | Type |
|-----------|--------|------|
| `max-width: 360px` | default.hbs | Ultra-small (not in Version2) |
| `max-width: 480px` | default.hbs | Small phone |
| `max-width: 768px` | default.hbs | Mobile/tablet |
| `max-width: 1023px` | default.hbs | Tablet |
| `min-width: 769px and max-width: 1023px` | default.hbs | Tablet range |
| `min-width: 1024px` | default.hbs | Desktop |
| `hover: none` | default.hbs | Touch devices |
| `min-width: 48rem` (768px) | app.css | Liebling original |
| `min-width: 64rem` (1024px) | app.css | Liebling original |
| `min-width: 80rem` (1280px) | app.css | Liebling original |

**Note:** default.hbs uses `max-width` px-based, app.css uses `min-width` rem-based. Edge cases possible at exactly 768px/1024px.

## Appendix: Animation Timing Map

| Duration | Easing | Used For |
|----------|--------|----------|
| `36s` | `linear infinite` | Marquee scroll |
| `1.8s` | `ease-in-out infinite` | Nav indicator bob |
| `1s` | `cubic-bezier(0.65, 0, 0.35, 1)` | Hero content reveal |
| `0.8s` | `cubic-bezier(0.65, 0, 0.35, 1)` | Wipe reveal L→R |
| `0.7s` | `cubic-bezier(0.76, 0, 0.24, 1)` | Page wipe, wipe reveal B→T |
| `0.5s` | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | Card wipe hovers, slider transitions |
| `0.35s` | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | Some button wipes (should be 0.5s) |
| `0.3s` | `ease` | Button hover transitions, general |
| `0.2s` | `ease` | Opacity, background transitions |
