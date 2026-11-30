# Baked Bites — Brand Visual Revamp

Source of truth: `public/baked-bites/Logobb.png` (the brief says `logo.png`; that file does not exist).
Every decision below maps to a logo trait: **[Swirl]** marbled pinks, **[Shadow]** hard offset pink shadow,
**[Sparkle]** four-point star, **[Badge]** circular badge, **[Cream]** warm cream ground, **[Est]** small tracked caps.

## 1. Current state

- **Tokens** (`app/globals.css`, `tailwind.config.ts`): copper/caramel palette (`caramel-gold`, `deep-chocolate`,
  `pastel-peach`, `soft-buttercream`, `vanilla-white`), aliased into shadcn semantics. ~330 direct usages across 26 files.
  Raw Tailwind colours (`gray-*`, `green-*`, `red-*`, `blue-*`, `black/*`) in checkout modal, toast, how-to-order, about, services.
- **Fonts** (`app/layout.tsx`): Poppins (body), Sacramento (all `h1–h6` + `font-heading`), Playfair (`font-serif`, used as body-ish italic).
  Wordmark rendered as Sacramento text in header/footer/hero; logo image is not used anywhere.
- **Effects**: `glassmorphic-card` (backdrop blur), `btn-3d` / `card-3d` / `input-3d` (soft blurred shadows), `glowing-button`
  (infinite shimmer), `professional-gradient-bg` (infinite gradient-shift on the whole site shell), `baked-hero-overlay`,
  `order-policy-wave`, `bg-gradient-to-*` washes, `backdrop-blur` on header/cart/admin header/shop filter panel.
- **Keyframes**: `gradient-shift`, `float`, `fade-in-up`, `slide-up`, `fade-in-scale`, `shimmer` (Tailwind), plus duplicated
  `gradient-shift` / `shimmer` and `cart-slide-in` in CSS. No `prefers-reduced-motion` handling.
- **Hero**: full-bleed photo + dimming overlay + centred glass card (banned pattern).
- **Home**: occasion chips with lucide icons; product grid; 4 identical testimonial cards with 5 lucide stars; pale CTA.
- **Other pages**: about uses 3 identical `rounded-2xl` icon-less cards + black gradient caption; services has a glass card over
  a darkened photo and `✓` bullets; how-to-order has a WhatsApp-green button.
- Add-to-cart feedback = a green toast only.

## 2. Final state

### Tokens (`:root`)
- Brand: `--bb-hot` `335 85% 50%`, `--bb-berry` `335 65% 53%`, `--bb-rose` `334 73% 64%`, `--bb-blush` `335 67% 80%`,
  `--bb-cream` `#fdf1ec` → `17 82% 96%`, `--bb-ink` `#3a0f22` → `333 59% 14%`, `--bb-ink-pink` `#b0185a` → `334 76% 39%`.
- Semantic remap: `--background` cream, `--foreground` ink, `--card` cream (slightly lifted: white is not on-brand, cards are
  separated by blush border instead), `--primary` ink-pink (see contrast decision), `--primary-foreground` cream,
  `--accent` hot, `--accent-foreground` cream, `--secondary` blush, `--secondary-foreground` ink, `--muted` blush-tinted cream,
  `--muted-foreground` ink at reduced lightness (must stay ≥4.5:1 on cream), `--border` blush, `--ring` ink-pink.
- Two functional status tokens not in the brand palette but needed so errors don't read as "brand pink":
  `--destructive` (deep brick red) and `--success` (deep green), status messaging only.
- Old five brand tokens deleted from CSS and Tailwind; `bb-*` exposed as Tailwind colours (`bg-bb-hot`, `text-bb-ink`, …).
- Shadows **[Shadow]**: `shadow-hard` `4px 4px 0 ink`, `shadow-hard-sm` `2px 2px 0`, `shadow-hard-berry` `4px 4px 0 berry`. Zero blur.
- Motion tokens: `--ease-pop` `cubic-bezier(0.34,1.56,0.64,1)`, `--ease-out` `cubic-bezier(0.22,1,0.36,1)`;
  `--dur-press` 140ms, `--dur-ui` 280ms, `--dur-reveal` 600ms. Exposed via Tailwind `transitionTimingFunction` / `transitionDuration`.
- Type scale (Tailwind `fontSize`, clamp-based): `display-xl` (≈44→88px, lh 1.0, tracking −0.03em), `display-lg` (≈36→60px, lh 1.05),
  `display-md` (≈28→40px, lh 1.1), `label` (12px, uppercase, tracking 0.18em) **[Est]**.

### Fonts
- Headings: **Fraunces** (variable, `SOFT` 100, `WONK` 1, `opsz` auto) — soft 70s serif echoing the wordmark's warmth.
- Body: **Figtree**. Both via `next/font/google`. Poppins, Sacramento **and Playfair** removed (Playfair would be a third
  family; its `font-serif` usages become Fraunces for display or Figtree for body copy).
- Logo image (`next/image`, `alt="Baked Bites"`) replaces all text wordmarks (header, footer, hero).

### Brand primitives (new, `components/brand/`)
- `swirl.tsx` — 3 hand-drawn blob/marble SVG paths in hot/rose/blush **[Swirl]**; props select variant + optional slow drift.
- `sparkle.tsx` — four-point star SVG **[Sparkle]**; used as bullet, active-nav mark, and add-to-cart pop.
- `badge-ring.tsx` — circular SVG `textPath` "EST. 2022 • CUSTOM CAKES • SWEET TREATS •", slow rotation **[Badge][Est]**.
- `reveal.tsx` — client component, one IntersectionObserver, adds a class once; children stagger via CSS custom property.
  No new dependency.

### Components
- **Button**: variants `default` (ink-pink bg, cream label, `shadow-hard`, presses into shadow on `:active`),
  `brand` (hot bg, cream label, **only at `size="lg"`** = 19px bold), `outline` (cream bg, ink border + hard shadow),
  `ghost`, `link` (ink-pink), `destructive` (token). No pill+shimmer; radius stays modest (`rounded-md`) so the hard shadow reads.
- **Card**: cream bg, 1px blush border, no blur shadow; opt-in `.card-lift` class = hard shadow appears on hover/focus-within.
- **Inputs**: shared `.field` class — cream bg, ink/40 border (blush alone fails 3:1 for form controls), ink-pink focus ring.
- **Chips/pills**: `.filter-chip` and `.stock-pill--*` restyled with blush/ink/ink-pink. "Featured" pill = ink bg + cream
  text + sparkle (any text on hot fails at 11px).
- **Header**: cream, no blur, solid bottom border; circular logo 48px (40px mobile); ink links; active = ink-pink underline
  + small sparkle. Mobile menu same tokens.
- **Footer**: full `--bb-ink` block, cream text, logo, blush link hover.
- **Hero**: asymmetric 7/5 grid. Left: `label` "Est. 2022 · South Africa", Fraunces `display-xl` headline (existing copy
  "Custom cakes and sweet treats — made with love…" split into headline + lede), brand CTA + outline CTA, socials as
  small ink text links. Right: circle-masked cake photo framed by two drifting swirls + rotating badge ring + one sparkle.
  On 360px: photo stacks above copy at ~260px, ring scaled down, swirls clipped by `overflow-hidden`.
- **Occasions**: lucide icons removed; chips with sparkle bullets in an offset two-row flow.
- **Shop preview**: left-aligned heading with label, no gradient wash.
- **Testimonials**: asymmetric — one large Fraunces pull quote + three smaller quotes in an offset column; stars removed
  (sparkle accent once); round cake-photo crop **[Badge]**.
- **Bottom CTA**: full-bleed `--bb-hot` block, swirl divider on top edge, cream `display-lg` heading, cream lede at ≥19px bold
  (see contrast), outline-on-hot button (cream bg, ink text).
- **Product card**: cream, blush border, `card-lift`, price in ink, category label in ink-pink, add-to-cart triggers sparkle pop.
- **Cart / checkout / toast**: tokens only, blur removed, `glassmorphic-card` → `Card`; stepper greys → muted tokens;
  toast uses success/destructive/ink tokens.
- **Other pages**: about — black gradient caption → cream caption strip below image; 3 identical cards → staggered
  text columns with sparkle bullets. Services — `✓` → sparkle; glass-over-dark-photo band → ink colour-block.
  How-to-order — WhatsApp button → brand button. Order page — gradient bg removed.
- **Admin**: token find/replace only, blur removed, no swirls/sparkles.

### Motion
- Kept/added: button press (140ms `--ease-out`), card lift (140ms), sparkle pop (280ms `--ease-pop`), swirl drift (≥24s, hero
  only), ring rotation (40s), section reveal (600ms, once, staggered 80ms), cart drawer slide (280ms).
- `@media (prefers-reduced-motion: reduce)`: loops off, reveals render visible, transitions ≈0ms.
- Only `transform` / `opacity` animated (colour changes on hover are instant state changes, not animations).

### Contrast decisions (computed, WCAG 2.x)
| Pair | Ratio | Use |
|---|---|---|
| ink on cream | 14.92 | all body + headings |
| ink-pink on cream | 6.07 | small pink text, links, labels |
| cream on ink-pink | 6.07 | default button labels (any size) |
| cream on ink | 14.92 | footer, services band, Featured pill |
| ink on blush | 8.75 | chips, stock pills |
| cream on hot | 3.88 | **large text only** (≥24px, or ≥18.66px bold) |
| white on berry | **4.49** | fails AA for small text by 0.01 → not used for labels |
| ink on hot | 3.85 | large text only |
| hot on cream | 3.88 | non-text UI only (shadows, sparkles, 3px underline) |
| rose / blush on cream | 2.90 / 1.70 | decorative only (swirls, card border) |

Two brief rules are adjusted because the numbers don't hold: (a) `--bb-berry` is *not* an AA-safe button background for
small white labels (4.49), so small-label buttons use `--bb-ink-pink`; berry is used for shadows/hover accents.
(b) "≥18px bold" on hot is just under the WCAG large-text threshold (18.66px bold), so hot buttons/text use ≥19px bold.

## 3. Files to change

| File | Change |
|---|---|
| `app/globals.css` | Replace palette + semantic vars; add shadow/ease/duration vars; delete `glassmorphic-card`, `btn-3d`, `card-3d`, `input-3d`, `glowing-button`, `professional-gradient-bg`, `baked-hero-overlay`, `order-policy-wave`, `display-heading`; add `.card-lift`, `.field`, reveal + sparkle-pop + swirl-drift + ring-spin keyframes, reduced-motion block; restyle stock pills, filter chip, sticky checkout bar (solid), focus-ring util; heading font → Fraunces |
| `tailwind.config.ts` | Remove old colours + unused keyframes/animations (`gradient-shift`, `float`, `fade-in-up`, `fade-in-scale`, `shimmer`); add `bb-*` colours, `destructive`/`success`, `fontFamily` display/body, `fontSize` scale, `boxShadow` hard set, easing/duration tokens |
| `app/layout.tsx` | Swap fonts to Fraunces + Figtree |
| `components/ui/button.tsx` | New variants (default/brand/outline/ghost/link/destructive) with hard-shadow press |
| `components/ui/card.tsx` | Cream/blush base, no soft shadow, Fraunces title |
| `components/ui/skeleton.tsx` | Token check only (keeps `animate-pulse`, gated by reduced motion) |
| `components/brand/swirl.tsx` | New — swirl SVG variants |
| `components/brand/sparkle.tsx` | New — sparkle SVG |
| `components/brand/badge-ring.tsx` | New — rotating text ring |
| `components/brand/reveal.tsx` | New — IntersectionObserver reveal wrapper |
| `components/site-shell.tsx` | Drop gradient bg class |
| `components/site-header.tsx` | Logo image, no blur, ink links + sparkle active state |
| `components/site-footer.tsx` | Ink block, logo, cream text |
| `components/cart-button.tsx` | Tokens; badge in ink-pink |
| `components/hero-section.tsx` | Asymmetric split hero (rename prop `backgroundSrc` → `photoSrc`) |
| `app/page.tsx` | Pass renamed prop; wrap sections in `Reveal` |
| `components/occasion-section.tsx` | Remove lucide icons, sparkle chips, offset layout |
| `components/shop-preview-section.tsx` | Remove gradient wash, new heading treatment, button variant |
| `components/testimonials-section.tsx` | Asymmetric quote layout, remove stars, round photo crop |
| `components/home-bottom-cta.tsx` | Full-bleed hot block + swirl divider |
| `components/product-grid.tsx` | Card styling, pills, sparkle pop on add, remove blur overlay |
| `components/shop-page-client.tsx` | Tokens, remove gradient bg + blurred filter panel |
| `components/cart-sidebar.tsx` | Tokens, remove blur |
| `components/cart-checkout-modal.tsx` | Tokens, `glassmorphic-card` → `Card`, `input-3d` → `.field`, greys/greens/reds → tokens, remove blur |
| `components/toast.tsx` | Status tokens, hard shadow, `animate-slide-up` → token transition |
| `components/contact-form.tsx` | `.field` inputs, tokens |
| `components/error-boundary.tsx` | Tokens |
| `app/about/page.tsx` | Tokens, caption strip, staggered columns |
| `app/services/page.tsx` | Tokens, sparkle bullets, ink band instead of glass-over-photo |
| `app/how-to-order/page.tsx` | Tokens, remove wave bg, brand button for WhatsApp |
| `app/contact/page.tsx` | Tokens; trim decorative icons, keep functional ones (phone/mail/map/clock) |
| `app/gallery/page.tsx` | Tokens, glass empty state → `Card` |
| `app/order/[token]/page.tsx` | Tokens, remove gradient bg, `display-heading` → type scale |
| `app/admin/layout.tsx`, `app/admin/page.tsx`, `app/admin/orders/page.tsx`, `app/admin/products/page.tsx`, `app/admin/login/page.tsx`, `components/admin-*.tsx` | Token pass only, remove blur + gradient bg |

No new dependencies.

## 4. Checklist

- [x] Step 1 — Tokens & fonts
  - [x] Rewrite `:root` palette, semantic vars, shadow/motion vars in `globals.css`
  - [x] Update `tailwind.config.ts` colours, fonts, type scale, shadows, easings; remove dead keyframes
  - [x] Swap fonts in `app/layout.tsx`
  - [x] Temporarily keep build green (old classes replaced in later steps; lint + build)
- [x] Step 2 — Shared primitives
  - [x] Button variants + press interaction
  - [x] Card base + `.card-lift`
  - [x] `.field` inputs, chips, stock pills, focus ring
  - [x] `components/brand/` swirl, sparkle, badge ring, reveal
  - [x] Reduced-motion block; lint + build
- [x] Step 3 — Header / footer / shell
  - [x] Header with logo + sparkle active state, no blur
  - [x] Ink footer with logo
  - [x] Shell + cart button; lint + build
- [x] Step 4 — Home
  - [x] Asymmetric hero (check 360px)
  - [x] Occasions, shop preview, testimonials
  - [x] Hot CTA block with swirl divider
  - [x] Reveal wrappers; lint + build
- [x] Step 5 — Shop / cart / checkout
  - [x] Product card + sparkle pop
  - [x] Shop client filters
  - [x] Cart sidebar, checkout modal, toast; lint + build
- [x] Step 6 — Remaining pages
  - [x] About, services, how-to-order, contact, gallery, order confirmation; lint + build
- [x] Step 7 — Admin token pass
  - [x] Admin layout, pages, forms; lint + build
- [x] Step 8 — Wrap-up
  - [x] `rg` for old token names, raw hex, `backdrop-blur`, `bg-gradient`, removed classes → zero hits
  - [x] Final contrast table of every pair used + list of removed classes/keyframes

## 5. Decisions (approved)

1. **Primary button colour** (chose ink-pink): ink-pink `#b0185a` for all normal buttons (AA at any size) and hot `#ec136f` only for large
   hero/CTA buttons — vs. hot everywhere with forced ≥19px bold labels (bulky in product cards and forms).
2. **Footer** (chose ink): ink (recommended — the hot CTA block sits right above it, two hot blocks back to back would merge) vs. hot.
3. **Status colours** (chose tokens): add `--destructive` / `--success` outside the brand palette (recommended — an error in brand pink
   reads as decoration) vs. render errors in ink-pink + bold text.

## 6. Ideas (not implemented unless asked)

- `lib/public-assets.ts` picks up every `.png/.jpeg` in `public/baked-bites/`, so `Logobb.png` and `Colour cheme.jpeg`
  currently appear in the gallery/shop image pool; they should be excluded or moved.
- Rename `Logobb.png` → `logo.png` to match the brief.
- Self-host a custom SVG of the logo for crisper small sizes.
- Dark mode (`darkMode: ["class"]` is configured but unused).
