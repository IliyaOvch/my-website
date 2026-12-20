---
name: "dark-precision-web-style"
description: "Sean's default website look, inspired by Offset Robotics: dark-first, one gold accent, bold tight type, and subtle motion. Use whenever building a website, landing page or web app UI for Sean unless he asks for another style."
---

# Dark precision web style

A premium, engineered look modeled on offsetrobotics.com: near-black surfaces, one gold accent, bold tightly tracked headlines, moody product imagery, and quiet motion that rewards moving the mouse and scrolling.

Copy the STYLE, never the brand. Do not use Offset's name, logo, product photos, copy, or the "BIOBUZZ" name. Use the project's own name, content and images.

Default build: a single self-contained HTML file (vanilla CSS and JS). If the project already uses Tailwind or React, translate the same tokens and behaviors into that stack (Tailwind equivalents are noted in places). Always respect `prefers-reduced-motion`.

If the user picks a different accent color, swap `--accent` everywhere and keep every other rule.

## 1. Design tokens

```css
@import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap');

:root {                     /* dark is the default */
  --bg: #0a0a0a;            /* page base */
  --bg-hero: #000;          /* hero + showcase bands */
  --bg-alt: #0b0b0c;        /* alternating band */
  --bg-band: rgba(38,38,38,.3); /* soft band (muted/30) */
  --card: #171717;          /* feature cards */
  --tile: #262626;          /* image tiles, icon boxes */
  --border: #262626;        /* 1px hairlines everywhere */
  --text: #fafafa;
  --text-muted: #a3a3a3;    /* body copy, subtitles */
  --accent: #fdc003;        /* gold: use sparingly */
  --accent-ink: #0b0b0c;    /* text on gold */
  --success: #4ade80;
  --radius-btn: 8px;
  --radius-card: 16px;
  --ease: cubic-bezier(0, 0, .2, 1); /* ease-out */
  font-family: 'Instrument Sans', ui-sans-serif, system-ui, sans-serif;
  color-scheme: dark;
}
html.light {                /* optional light mode via nav toggle */
  --bg: #fff; --bg-hero: #000; --bg-alt: #fafafa; --bg-band: #f5f5f5;
  --card: #fff; --tile: #f5f5f5; --border: #e5e5e5;
  --text: #0a0a0a; --text-muted: #737373; color-scheme: light;
}
body { background: var(--bg); color: var(--text); font-size: 16px; line-height: 1.5; -webkit-font-smoothing: antialiased; }
```

Color rules:
- Everything is grayscale except the gold accent and small status colors.
- Gold appears in only these places: the second half of two-tone headlines, the single main conversion button, star ratings, the logo mark, and "deal" pills.
- Status pills use a 15% tint of the color as background plus the full color as text (e.g. `background: rgba(74,222,128,.15); color: var(--success)`; gold version `rgba(253,192,3,.15)` with gold text, hover to 25%).
- Sections are separated by 1px `var(--border)` lines and by alternating `--bg` / `--bg-hero` / `--bg-alt` / `--bg-band`, never by bright color blocks.

## 2. Typography

One family: Instrument Sans, weights 400/500/600/700.

| Role | Size | Weight | Tracking | Notes |
|---|---|---|---|---|
| Hero headline | clamp(2.5rem, 5vw, 3.75rem), line-height 1 | 700 | -0.025em | ALL CAPS, last word(s) in gold |
| Section title (h2) | 2.25rem / 2.5rem line | 600 | -0.025em | sentence case |
| Card title (h3) | 1.125rem / 1.75rem | 600 | -0.025em | |
| Lead / subtitle | 1.125rem, line-height 1.625 | 400 | normal | `--text-muted`, max-width ~42rem |
| Body | 1rem / 1.5rem | 400 | normal | `--text-muted` |
| Buttons, nav | 0.875–1rem | 500 (600 for gold CTA) | normal | |
| Small / pills | 0.75rem | 500 | normal | |
| Footer column heads | 0.75rem | 600 | 0.05em | UPPERCASE |

Two-tone headline pattern: first sentence in `--text`, payoff sentence in `--accent` on its own line. Example shape: "The [thing] of [the best]. Now for [everyone]." In hero body copy, bold the credibility phrase in white ("proven on our own robot").

## 3. Page structure (in order)

1. **Announcement bar**: thin full-width strip (dark olive-gold tint, e.g. `#2a2810`), 12px centered white text with an underlined bold link, X close button at right that hides it (remember in localStorage inside try/catch).
2. **Sticky header**: `position: sticky; top: 0; background: rgba(10,10,10,.7); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border)`. Logo left, nav items with chevrons in the middle, icon buttons at right (search, theme toggle, account, cart). Transition background/border/blur over 300ms ease-out.
3. **Hero**: full-width, ~100vh minus header, `--bg-hero`. Background is a muted, autoplaying, looping `<video playsinline>` of product renders (or a dramatic dark image), `object-fit: cover`, with two gradient overlays for a vignette (a radial darkening plus a gradient toward the text side). Text block is right-aligned (or centered) at max-width ~56rem: ALL-CAPS headline, 2–3 lines of lead text, then two buttons (solid white primary plus outline ghost).
4. **"Proven" band**: centered title and muted subtitle, then the infinite product-tile marquee with the cursor spotlight (see Motion).
5. **Showcase split section**: large rounded image card (16px radius, 1px border) on one side; on the other a two-tone headline, a paragraph, a small icon list of what you get, then a gold CTA with → and an outline button, plus an 12px muted fine-print line.
6. **Material/texture section** on `--bg-alt` with the carbon-fiber weave: two-tone headline, paragraph, and a 2x2 grid of mini features (icon in a 32px rounded tile, bold title, 2-line muted text). Next to it, a large image card with a row of small thumbnail tiles underneath.
7. **"What sets us apart"**: centered title and subtitle, then a 4-column grid of feature cards.
8. **Testimonials**: draggable horizontal carousel of cards with gold 5-star rows, quote, name in bold and what they bought in muted text.
9. **Product grids** ("New", "Recommended"): h2 left-aligned with a 1px rule under it, 5–6 column grid of product tiles.
10. **Footer**: logo plus one-line tagline; columns with small uppercase heads (Contact, Information); "Stay updated" email input plus full-width white Join button; 1px rule; centered copyright.

Layout: container `max-width: 80rem` (7xl) with `padding-inline: 1.5rem`; narrower `max-width: 48rem` for centered intros. Generous vertical rhythm: sections `padding-block: 4rem` (mobile) to `6rem` (desktop). Grids collapse to 2 columns on tablet and 1 on phones; the hero text centers on phones.

## 4. Components

**Buttons** (height ~40px, padding 0 24px, radius 8px, font 14px/500, transition colors 200ms):
- Primary: `background:#fff; color:#18181b` → hover `rgba(255,255,255,.9)`.
- Ghost/outline: `border:1px solid rgba(255,255,255,.4); color:#fff; background:transparent` → hover `background: rgba(255,255,255,.1)`.
- Gold conversion: `background: var(--accent); color: var(--accent-ink); font-weight:600` with a trailing → arrow; hover `opacity:.9`. Only one per section.

**Feature card**: `background: var(--card); border:1px solid var(--border); border-radius:16px; padding:24px;` icon in a 36px rounded-8px `--tile` box at the top, h3, muted 14px text.

**Product tile**: square `--tile` box, radius 16px, `border: 2px solid rgba(64,64,64,.5)`, product image `object-fit: contain; padding: 12px; filter: drop-shadow(0 3px 4px rgba(0,0,0,.7)) drop-shadow(0 1px 2px rgba(0,0,0,.5));`, status pill absolutely positioned top-right, deal pill bottom-center. Under it: name (14px/500, up to 3 lines), price range in muted text ("$24.99 – $139.99"), sale price in white with the old price struck through in muted text.

**Thumbnail tile**: `border:1px solid rgba(255,255,255,.1); border-radius:8px; background: radial-gradient(circle at 50% 40%, #3a3a3d, #161618 80%)` → hover `border-color: rgba(255,255,255,.3)`.

**Nav dropdown**: opens on hover. The hovered nav item gets a subtle pill (`background: rgba(255,255,255,.06); border:1px solid var(--border); border-radius:8px`) and its chevron flips up; the menu is a dark panel (`--bg`, 1px border, 8px radius, small padding) of plain text links that highlight on hover.

**Carbon-fiber texture** (one section only):

```css
.weave::before { content:""; position:absolute; inset:0; pointer-events:none;
  background-image:
    repeating-linear-gradient(45deg, rgba(255,255,255,.035) 0 6px, transparent 6px 12px),
    repeating-linear-gradient(-45deg, rgba(255,255,255,.024) 0 6px, transparent 6px 12px);
  mask-image: radial-gradient(90% 70% at 70% 20%, #000 10%, transparent 75%); }
```

## 5. Motion and interaction (the signature)

The motion is what makes the style. It's always subtle, ease-out, and never bouncy. Include all of these unless the page has no place for one.

1. **Hero entrance**: the text block fades in over 700ms (`@keyframes enter {from{opacity:0}}`); the hero video loops continuously behind the vignette.
2. **Scroll-linked section reveal**: section intros fade from about 0.4 to 1 opacity as they scroll into view, with opacity tied to scroll position rather than a one-shot trigger.
   ```js
   const fades = document.querySelectorAll('[data-scroll-fade]');
   const upd = () => fades.forEach(el => { const r = el.getBoundingClientRect();
     el.style.opacity = Math.min(1, Math.max(0.35, (innerHeight - r.top) / (innerHeight * 0.45))); });
   addEventListener('scroll', upd, { passive: true }); upd();
   ```
3. **Infinite marquee**: a row of product tiles scrolling left forever, slowly (about 90–100s per loop, linear), with edges fading out.
   ```html
   <div class="marquee" aria-hidden="true" style="overflow:hidden; mask-image:linear-gradient(to right,transparent,#000 12%,#000 88%,transparent)">
     <div class="marquee-track"><!-- tiles, then the SAME tiles again --></div></div>
   ```
   ```css
   .marquee-track { display:flex; gap:2rem; width:max-content; animation: marquee 95s linear infinite; }
   @keyframes marquee { to { transform: translateX(-50%); } }
   ```
4. **Cursor spotlight on tiles**: the tile nearest the mouse lights up fully and its neighbors half. A soft white glow tracks the cursor along the tile's border.
   ```css
   .spot-tile { --reveal:0; --mx:50%; --my:50%; position:relative; }
   .spot-tile::after { content:""; position:absolute; inset:-2px; border-radius:inherit; padding:2px; pointer-events:none;
     background: radial-gradient(180px circle at var(--mx) var(--my), rgba(255,255,255,.6), rgba(255,255,255,.12) 60%, transparent 80%);
     -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
     opacity: var(--reveal); transition: opacity .3s var(--ease); }
   .spot-tile > .face { background: color-mix(in srgb, var(--tile) calc(100% - var(--reveal) * 25%), #fff); transition: background .3s var(--ease); }
   ```
   ```js
   const tiles = [...document.querySelectorAll('.spot-tile')]; let raf;
   addEventListener('pointermove', e => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => tiles.forEach(t => {
     const r = t.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width/2), e.clientY - (r.top + r.height/2));
     t.style.setProperty('--reveal', d < r.width * .8 ? 1 : d < r.width * 1.9 ? .5 : 0);
     t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px'); })); });
   ```
5. **Image zoom on hover**: big feature images scale 1.02–1.03 over 700ms ease-out inside an `overflow:hidden` rounded card; product-tile images scale 1.03 over 200ms. Tailwind: `transition-transform duration-700 ease-out group-hover:scale-[1.02]`.
6. **Border brighten on hover**: thumbnails and outline elements go from 10% to 30% white border (`transition: border-color .2s`).
7. **Floating frosted pill**: "See products ↓" fixed at bottom center (`bottom:18px`), `background: rgba(10,10,10,.55); backdrop-filter: blur(12px); border:1px solid var(--border); border-radius:10px`. It smooth-scrolls to the products. When the products section is reached (IntersectionObserver), it slides down 12px and fades out over 300ms ease-out, and comes back when you scroll up.
8. **Draggable carousel** for testimonials: `cursor:grab`, `cursor:grabbing` while dragging, `touch-action: pan-y`, and pointer events to drag `scrollLeft` with scroll-snap.
9. **Theme toggle**: crossfade between light and dark logo images (opacity 300ms) and switch the `html.light` class.
10. **Header**: colors, border and blur all transition at 300ms ease-out.

Reduced motion: wrap the marquee, video autoplay, hero fade and hover zooms in `@media (prefers-reduced-motion: no-preference)`, or stop them under `reduce`. Turn off the spotlight on touch devices (`(hover: none)`).

## 6. Imagery

- Product or object renders on pure black with dramatic side lighting; dark parts with bright metal highlights.
- Real images go in rounded 16px cards with 1px borders; nothing floats without a container except the hero background.
- With no real images, use clean placeholder tiles (`--tile` background plus a simple line icon) rather than stock photos or emoji.

## 7. Copy tone

- Short, punchy, confident. One idea per sentence.
- Build in credibility: "designed by former competitors," "proven on our own build."
- Feature titles are 2–4 words ("Rigid and lightweight", "Fast shipping"), followed by one plain sentence.
- Button labels are verb-first and short ("Shop kits", "Get the CAD free →").

## 8. Final checklist

- [ ] Dark by default, only one accent color, and gold used in 5 or fewer kinds of places
- [ ] Instrument Sans loaded; headlines 600–700 with -0.025em tracking
- [ ] At least one two-tone headline
- [ ] Sticky blurred header and announcement bar
- [ ] Hero with video or dramatic image plus vignette, and white and outline buttons
- [ ] Marquee with edge fade and cursor spotlight
- [ ] Scroll-linked fades, hover zooms and border brightening
- [ ] Floating frosted pill that hides at the products
- [ ] Responsive down to 375px; reduced-motion respected
- [ ] No Offset branding, copy or images
- [ ] Open the page and look at it (desktop and mobile) before handing it over