# Lulu Tokki design system (locked)

Hallmark v2.0.0, theme Sticker recoloured to the brand rose and gold, genre playful. Every public page shares this system. `Admin` is an app screen and is not part of it.

## Files

- `src/tokens.css`: every colour, font, radius, shadow and scale token. The light sheet and the dark vinyl colourway (`[data-theme="dark"]`). Legacy names (`--brand`, `--card`, `--text`, ...) are aliases kept for older inline styles. New code uses the role names.
- `src/base.css`: reset, focus ring, heading rules, `.container`, `.visually-hidden`, reduced-motion clamp. Do not edit.
- `src/index.css`: the stamp, then chrome and shared components (listed below) and the home page. Do not edit from a page; add page rules to `src/styles/<page>.css` and import it from the page.

## Material

- Paper ground (`--color-paper`, `-2`, `-3`), ink text (`--color-ink`, `-2`, `--color-muted`), dashed `--color-rule` rules.
- One rose accent (`--color-accent`, hover `--color-accent-deep`, text on it `--color-accent-ink`) and one gold (`--color-accent-2`, text `--color-accent-2-ink`). `--color-slot` is the pink behind photographs.
- Die-cut stickers: `.diecut` = 6px white border, `--radius-card` 18px, hard offset shadow `--shadow-card`. Photos use `.diecut.diecut--photo > figure.photo > img`. A sticker may tilt 1 to 3 degrees; never more.
- Coloured fills (`.fill--rose`, `.fill--gold`, `.fill--ink`) are die-cut panels for navigation tiles or one emphasis per screen.

## Type

- Display: `var(--font-display)` (Lalezar; Secular One covers Hebrew). Weight `var(--display-weight)`, tracking 0. Headings only and prices (`.price`).
- Body: `var(--font-body)` (Rubik 400/600). 16px minimum.
- Sizes only from `--text-*` tokens. Labels are body face, a step smaller, sentence case, never tracked capitals, never an eyebrow above a heading.

## Space and layout

- Spacing only through `--space-*` (3xs 2 to 4xl 144). Container `.container` (1440 cap, gutters grow).
- Sections: `section.section` (+ `.section--tight`), head in `.section-head` (h2 + optional `.lead` or action), grids with `minmax(0, 1fr)` tracks.
- Product grids use `.grid-products` (4 / 3 / 2 columns) with `<ProductCard product index />`.

## Shared components (in index.css)

- Buttons: `.btn` (outline), `.btn--primary` (the one filled rose action per view), `.btn--ink`, `.btn--sm`, `.btn--block`. Icon buttons `.icon-btn`, `.icon-btn--raised`. Height 44 to 52px.
- `.chip` (with `aria-pressed` or `aria-checked`), `.chips` row, `.tag` (+ `--ink`, `--rose`), `.stepper` (+ `--sm`) with buttons and `<output>`, `.textlink`, `.price` (+ `<small>` currency), `.heat`, `.rating`.
- Overlays: `CartDrawer` and `QuickView` are mounted once in App. Open them with `setCartDrawer(true)` and `openQuickView(product)` from `src/components/uiStore.js`. Adding to cart from a product page or quick view opens the drawer; a product card adds in place and swaps its button for a `.stepper.pcard__stepper` bound to the cart line (bin at 1, plus capped at stock). No success toast.
- Search: `SearchBox` (nav). `/store?q=` is read by Catalog.
- Helpers: `src/utils/categories.js` (`CATEGORIES`, `categoryLabel(key, t)`, `formatPrice`), `productName(product, lang)`, `calculateOrderTotals` (never change pricing or shipping logic).
- Reveal: `useReveal(ref)` + `data-reveal` on an element: the one reveal on the site. Do not add other entrance animations.

## Icons

lucide-react only, `aria-hidden="true"` with a text label or `aria-label` on the control. Never an emoji as an icon (a product's own `emoji` field may stand in for a missing product photo).

## Rules every page keeps

- No literal colours, fonts or pixel spacing in new CSS or inline styles: tokens only. Inline `style` only for a custom property like `--i`.
- Logical properties (`inline-start`, `padding-inline`); the site runs RTL in Arabic and Hebrew.
- Every control has `:focus-visible` (base.css gives it; do not remove outlines). Only `transform` and `opacity` animate, never `transition: all`.
- No dashes or arrows in copy (no em or en dash, no arrow glyphs), no middle dots joining meta, no invented numbers, reviews or testimonials. Hide ratings when `reviews` is 0.
- Strings: use `t(key)` where a key exists, otherwise `tr(ar, en, he)` with all three languages.
- Keep every route, link target, handler, form field name and id that exists today.
