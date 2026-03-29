# Ghost Liebling — UI Audit & Theme Consistency Report

**Date:** 2026-03-26
**Scope:** `default.hbs` inline styles, `index.hbs`, `partials/header.hbs`
**Themes:** Light (red bg, black accent) / Dark (black bg, red/white accent)

---

## P0 — Critical (Invisible / Broken in Dark Mode)

### 1. Hardcoded `rgba(0,0,0,...)` colors — invisible on dark backgrounds

Every card, meta line, excerpt, footer, and border uses black-based rgba that disappears in dark mode.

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

**Fix:** Create theme-aware CSS variables and use them everywhere:

```css
[data-theme="light"] {
  --text-primary: #000;
  --text-muted: rgba(0,0,0,0.5);
  --text-faint: rgba(0,0,0,0.3);
  --border-subtle: rgba(0,0,0,0.08);
  --tag-bg: rgba(0,0,0,0.08);
  --card-placeholder-bg: rgba(0,0,0,0.06);
}
[data-theme="dark"] {
  --text-primary: #fff;
  --text-muted: rgba(255,255,255,0.5);
  --text-faint: rgba(255,255,255,0.3);
  --border-subtle: rgba(255,255,255,0.08);
  --tag-bg: rgba(255,255,255,0.08);
  --card-placeholder-bg: rgba(255,255,255,0.06);
}
```

Then replace all hardcoded values with these variables.

---

### 2. Hover inversion colors assume black wipe — wrong in dark mode

Hover states flip text to `rgba(255,255,255,...)` assuming the wipe overlay is always black. In dark mode the wipe is `--nav-wipe: #fff`, so inverted text should be `rgba(0,0,0,...)`.

| Selector | Current hover color | Dark mode problem |
|----------|-------------------|-------------------|
| `.p-post-card:hover .p-post-card__date/excerpt/footer` | `rgba(255,255,255,0.5)` | White text on white wipe |
| `.p-featured-card:hover .p-featured-card__meta/excerpt/number/year` | `rgba(255,255,255,0.5)` | White text on white wipe |
| `.p-featured-card:hover .p-featured-card__tag` | `background: rgba(255,255,255,0.1)` | Near-invisible on white wipe |
| `.p-post-card:hover .p-post-card__tag` | `background: rgba(255,255,255,0.1)` | Near-invisible on white wipe |

**Fix:** Create hover-state variables that flip with theme:

```css
[data-theme="light"] {
  --hover-text-muted: rgba(255,255,255,0.5);
  --hover-tag-bg: rgba(255,255,255,0.1);
}
[data-theme="dark"] {
  --hover-text-muted: rgba(0,0,0,0.5);
  --hover-tag-bg: rgba(0,0,0,0.1);
}
```

---

### 3. Marquee — black on black in dark mode

```css
.p-marquee-strip { background: #000; }
.p-marquee-track span { color: var(--background-color); }
```

In dark mode: `--background-color: #000` → black text on black background = invisible.

**Fix:** Use theme variables:

```css
.p-marquee-strip { background: var(--nav-text, #000); }
.p-marquee-track span { color: var(--nav-bg); }
```

---

### 4. QR code invisible in dark mode

The QR SVG (`qr-email.svg`) is black lines on transparent bg. On dark theme's `--nav-bg: #000` panel it disappears entirely.

**Fix:** Add CSS filter inversion in dark mode:

```css
[data-theme="dark"] .p-header__qr-img {
  filter: invert(1);
}
```

---

## P1 — High (Broken but less visible)

### 5. Hero section doesn't flip with theme

```css
.m-hero { background-color: #F40C3F !important; }
```

Always red regardless of theme. In dark mode it should probably be `#000` or `#111`.

**Fix:**

```css
.m-hero { background-color: var(--nav-bg) !important; }
```

Or create specific hero variables.

---

### 6. Subscribe button hardcoded colors

```css
.m-hero .m-button.filled {
  background: #F40C3F !important;
  color: #000 !important;
  border: 2px solid #000 !important;
}
.m-hero .m-button.filled::after { background: #000; }
.m-hero .m-button.filled:hover { color: #F40C3F !important; }
```

Doesn't flip with theme.

**Fix:** Use `var(--nav-bg)`, `var(--nav-text)`, `var(--nav-wipe)` etc.

---

### 7. Frame border invisible in dark mode

```css
body::before {
  border-top: 15px solid #000;
  border-left: 15px solid #000;
  border-right: 15px solid #000;
}
```

Black frame on black background = invisible.

**Fix:** Use a variable or at minimum make the border match:

```css
body::before {
  border-color: var(--nav-text, #000);
}
```

Or keep black intentionally (frame blends into dark bg = no visible frame, which could be a design choice).

---

### 8. `.m-article-card` (tag/author pages) — all hardcoded `#000`

The `.m-article-card` system (used on tag pages, author pages, etc.) uses hardcoded `#000` for:
- Card border: `2px solid #000`
- Featured card border-right: `2px solid #000`
- Featured star bg: `#F40C3F`
- Hover wipe bg: `#000`
- Hover text: `#F40C3F`
- Arrow color: `#F40C3F`
- All shared border logic in `.l-grid.centered`

All break in dark mode.

**Fix:** Replace all `#000` with `var(--nav-text)` and `#F40C3F` with `var(--nav-text-inv)` in the `.m-article-card` section.

---

## P2 — Medium (Visual polish)

### 9. Dark mode navbar border too subtle

```css
[data-theme="dark"] { --nav-border: rgba(255,255,255,0.1); }
```

Button dividers, hire-me borders are barely visible. Consider `rgba(255,255,255,0.2)` or `#F40C3F`.

---

### 10. SideNav indicator red-on-red in light mode

```css
.p-sidenav__indicator { background: #F40C3F; }
```

Light theme background is `#F40C3F` → red dot on red frame border. It's technically on the black frame, but if the frame area bleeds or overlaps it could be hard to see.

**Fix:** Make it theme-aware:

```css
.p-sidenav__indicator { background: var(--nav-text, #F40C3F); }
```

---

### 11. Page wipe always `#111`

```css
.p-page-wipe { background: #111; }
```

Works visually in both themes (dark curtain), but could use theme variable for consistency.

---

### 12. Featured card body — CTA doesn't push to bottom

`.p-featured-card__body` is just `padding: 20px 24px 24px` — no flex/auto-margin. If the excerpt is short, "Read Post ↗" sits right under it instead of at the bottom. Regular post cards use `margin-top: auto` on footer.

**Fix:**

```css
.p-featured-card__body {
  padding: 20px 24px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.p-featured-card__cta {
  margin-top: auto;
}
```

---

### 13. Mobile menu always dark — doesn't flip

Lines 554-612: the mobile slide-out menu is hardcoded `#000` bg, `#fff` text, `#F40C3F` active. It never changes with theme. Could be intentional (always dark menu like Version2), but note it doesn't match the light theme aesthetic.

---

## P3 — Low (Code cleanup)

### 14. Duplicate `background` on `.p-header__bar`

```css
.p-header__bar {
  background: var(--nav-bg);      /* line 237 */
  background: var(--nav-btn-bg);  /* line 242 — overwrites */
}
```

Both resolve to the same value. Remove one.

---

### 15. `.p-featured-slider__btn + .p-featured-slider__btn` defined twice

```css
/* line 837 */
.p-featured-slider__btn + .p-featured-slider__btn {
  border-left: 1.5px solid #F40C3F;
}
/* line 857 */
.p-featured-slider__btn + .p-featured-slider__btn {
  border-left: none;
}
```

Second overwrites first — the first rule is dead code.

---

### 16. `.p-header__nav-link` defined twice

```css
/* line 381 */
.p-header__nav-link { font-family: ...; font-size: ...; ... }
/* line 402 */
.p-header__nav-link { position: relative; }
```

Should be merged into one declaration.

---

### 17. `.p-header__btn--search` styles exist but no search button in header

Lines 326-337 define styles for `.p-header__btn--search` including border, hover wipe, and icon inversion. But `partials/header.hbs` has no element with this class. Dead CSS.

---

### 18. Touch device hover disable may be too aggressive

```css
@media (hover: none) {
  .p-header__btn-wipe,
  .p-header__btn-text-inv,
  .p-header__theme-icon-inv { display: none; }
}
```

This completely removes the wipe overlay and inverted text/icons on touch. The navbar buttons lose their visual feedback layer entirely. Consider using `:active` styles instead for touch feedback.

---

## Recommended Implementation Order

1. **Create theme-aware CSS variables** (text-muted, text-faint, border-subtle, tag-bg, hover variants)
2. **Replace all hardcoded rgba/hex** in card sections with these variables
3. **Fix marquee** (theme-aware bg + text)
4. **Fix QR invert** (CSS filter in dark mode)
5. **Fix hero + subscribe button** (use nav variables)
6. **Fix `.m-article-card`** section (use nav variables)
7. **Fix frame border** (decide: invisible in dark or use variable)
8. **Clean up dead CSS** (duplicate rules, unused selectors)
9. **Add featured card body flex** (CTA push to bottom)
10. **Polish** (navbar border opacity, sidenav indicator, mobile menu)
