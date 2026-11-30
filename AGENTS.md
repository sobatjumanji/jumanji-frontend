# Jumanji 2027 — project context

The official site for **Jumanji 2027**, the annual campus expo of **MAN 1 Jember**.
One page for the event, 22 campus dossiers, and an organizer page. Indonesian only.

## Event facts

- Theme: **SUPERNOVA — Exploding Potential, Creating Impact**
- Tagline: **"Raih Bintang, Taklukkan Tantangan!"**
- Date: **Sabtu, 16 Januari 2027**, 07.00–13.00 WIB
- Venue: **Lapangan Basket MAN 1 Jember**
- Audience: all grade XII students of MAN 1 Jember
- **Free and mandatory** for grade XII. No visitor registration, no accounts, no
  donation section, no CMS. Everything is edited in source.

These values live in `lib/site.ts` (`site`). Change them there, not in components.

## Stack and commands

- Next.js **16.4.6** (App Router), React **19.3**, TypeScript
- Tailwind CSS **4.3.3** via `@tailwindcss/turbopack` (no `tailwind.config`)
- `motion` (Framer Motion) for interaction and reveals
- pnpm 12 — **pnpm**, not npm or bun
- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and the Turbopack
  CSS loader rule

```bash
pnpm dev        # http://localhost:3000
pnpm build      # builds the public site and photo portal
pnpm typecheck  # tsc --noEmit
```

There is no lint or test script. `pnpm typecheck && pnpm build` is the check.

## Repo map

```
app/
  layout.tsx                 fonts, metadata, header/footer, .paper-bg + .nova-sky
  page.tsx                   home: Hero → Ticker → Campus → Rundown → Activity →
                             Documentation → FAQ → OrganizerCta
  globals.css                all tokens, materials, component classes, keyframes
  kampus/[slug]/page.tsx     static dossier per campus (generateStaticParams)
  kampus/[slug]/not-found.tsx
  panitia/page.tsx           committee structure
  not-found.tsx
components/
  layout/site-header.tsx     fixed glass pill nav + mobile <dialog> menu
  layout/site-footer.tsx     glass footer
  ui/                        shared primitives: stickers, icons, deer mascot,
                             reveal, magnetic, section heading
features/
  landing/components/        one file per home section + its local data
  campuses/data.ts           Campus records, helpers, tone colours
  campuses/components/       grid, card, logo, detail
  organizers/data.ts         core team roles and divisions
lib/
  site.ts                    event metadata, nav, countdown flag
  utils.ts                   cn()
  use-prefers-reduced-motion.ts
public/logos/                Campus logos (lossless WebP)
```

Path alias: `@/*`. Put feature code in `features/<feature>/`, shared primitives in
`components/ui/`, layout in `components/layout/`, helpers in `lib/`.

## Visual identity

**Purple frosted glass over paper stickers, inside a supernova.**

The material is a sticker sheet cut from tinted glass: every surface keeps the
ink outline, hard offset shadow, small rotation, tape, stamp, and pill-label
language, while its fill is translucent white-to-lilac with a diagonal sheen and
`backdrop-filter`. Nothing is a flat default component.

### Tokens (`app/globals.css`, `:root` + `@theme inline`)

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#efe6ff` | lavender page base |
| `--paper-2` | `#fbf8ff` | lightest surface |
| `--paper-3` | `#e3d5ff` | inset/track fill |
| `--ink` | `#1a0f38` | outlines, text |
| `--ink-soft` | `#3a2a66` | secondary text |
| `--muted` | `#67578f` | captions |
| `--violet` | `#6b3bf0` | primary action |
| `--violet-deep` | `#3a10a8` | gradient end |
| `--violet-soft` | `#e7dbff` | soft fills |
| `--magenta` | `#ff3ea5` | accent, stamps |
| `--pearl` | `#d3c2ff` | former gold role |
| `--cyan` | `#4fd6ea` | cool accent |
| `--mint`, `--red` | `#9df0d4`, `#ff5a6e` | status accents |

Glass tokens: `--glass`, `--glass-strong`, `--glass-tint`, `--glass-edge`,
`--glass-blur`. Radii `--radius: 26px`; shadows `--shadow`, `--shadow-sm`,
`--shadow-lg`; easing `--ease`, `--spring`.

Never reintroduce the old cream/gold palette. Gold was renamed to **pearl**
everywhere (`bg-pearl`, `label--pearl`, tone key `pearl`, `btn-gold` → `btn-violet`).

### Typography

- Display: **Bricolage Grotesque** (`--font-display`)
- Body: **Plus Jakarta Sans** (`--font-body`)
- Loaded with `next/font/google` in `app/layout.tsx`; no other font families.
- Display type is tight (`tracking-[-0.035em]`) and heavy; body stays readable at
  16px+ on mobile inputs.

### Material classes

- `.paper`, `.paper-sm` — glass panels with ink border, sheen, inset highlight,
  hard shadow. `.paper` also sets `position: relative`.
- `.glass` — tinted glass for the footer and menu sheet.
- `.orb` — frosted circle behind the mascot.
- `.panel-violet` — deep violet CTA band with a masked ray fan (`::before`).
- `.logo-badge` — violet gradient circle with a white star.
- `.ticker-band` — glass ribbon for the marquee.
- `.label`, `.label--violet`, `.label--pearl`, `.label--magenta`
- `.btn`, `.btn-violet`, `.btn-paper`, `.btn-sm`
- `.chip`, `.input-paper`, `.campus-card`, `.logo-plate`, `.receipt`, `.polaroid`,
  `.stamp`, `.tape`

### Supernova layers

- `.paper-bg` — fixed lavender base with a star-field SVG tile, dot grid, violet/
  magenta/cyan blooms, and noise. The blooms exist so the frosted panels have
  something to blur.
- `.nova-sky` — fixed, static ray fan bleeding in from the top-right. This is the
  distant explosion behind every section.
- `.nova` — the live hero burst: `.nova__rays` (rotating fan), `.nova__glow`,
  `.nova__ring`, `.nova__orbit` with a sticker dot per orbit.
- `.nova-shock` — one-shot expanding ring on page load.
- `.nova-title-glow` — soft magenta/violet glow behind the `SUPERNOVA` wordmark.
- `.nova-halo` — slow ray ring around the large logo on campus dossiers, tinted by
  the campus `--tone`.
- `.campus-card::after` — corner ray fan that brightens and rotates on hover/focus.
- `NovaBurst` in `components/ui/stickers.tsx` — 8-spike irregular explosion with a
  white star core. Use it at 40px and above; it reads as a gear when smaller.

## CSS rules that matter

1. **Every component class lives inside one `@layer components` block.** It starts
   before `.paper-bg` and closes after `.stamp`. A stray `}` there unlayers the rest
   and silently breaks Tailwind utility overrides (e.g. `hidden md:inline-flex` on a
   button). Add new classes inside that block, not between sections.
2. Prefer Tailwind utilities for layout/spacing; use component classes for material,
   pseudo-elements, and repeated treatments; use inline CSS variables for computed
   values (`--tone`).
3. Use `cn()` from `@/lib/utils` for conditional classes.
4. `backdrop-filter` is intentional and load-bearing. If blur performance becomes a
   problem on low-end Android, remove it from `.campus-card` first, not from panels.
5. Keep the star field and `.nova-sky` static. Only transforms/opacity animate.

## Content model — where to edit

- **Event metadata, nav, countdown flag** — `lib/site.ts`
- **Campus list** — `features/campuses/data.ts`. Records with `slug`, `short`,
  `name`, `city`, `type`, `logo`, `tone`, `coordinator`, `booth`, `instagram`,
  `programs`. `null` renders as "Menyusul"; `programs: []` renders the placeholder
  copy. Logos live in `public/logos/`: `/logos/<slug>.webp` for badges and
  `/logos/<slug>-detail.webp` for larger dossier badges. Export both as lossless
  WebP (fit within 132×132 and 288×288 respectively, without upscaling).
  Helpers: `getCampus`, `getCampusNeighbours`, `campusCities`, `campusToneColor`.
- **Committee** — `features/organizers/data.ts` (`committee`). Groups contain member
  names, roles, badges, and optional portraits.
- **Rundown** — inline array in `features/landing/components/rundown.tsx` (draft,
  marked with a `stamp`).
- **FAQ** — inline array in `features/landing/components/faq.tsx` (draft answers).
- **Documentation** — inline `slots` in `features/landing/components/documentation.tsx`;
  placeholders only, no media yet.
- **Activity copy** — `features/landing/components/activity.tsx`.
- **FAQ/rundown/committee content must stay plausible Indonesian.** Do not invent
  names, dates, or numbers beyond what the organizer supplied.

## Behaviour contracts

- **No full-page reloads** on internal navigation. Use `next/link`; the campus card →
  detail transition uses React `ViewTransition` to morph the card frame into the
  matching campus hero while its content fades without scaling.
- **No visitor accounts, registration, or payment.** The site is informational.
- **Countdown is off by default.** `NEXT_PUBLIC_SHOW_COUNTDOWN=true` at build time
  enables it (`showCountdown` in `lib/site.ts`). `NEXT_PUBLIC_*` is inlined at build.
- **The activity is paper-first.** About 15% of students do not carry phones. The
  real mechanism is one printed "Paspor Bintang" per class, stamped at each booth and
  returned to the homeroom teacher. The on-site passport is a clickable demo with
  local state only — never persist it or imply it replaces the printed card.
- **The mascot is a deer**, an interactive SVG in `components/ui/deer-mascot.tsx`
  (blinks, ears react, pupils follow the pointer). It is placeholder art with a slot
  for the final illustration; keep the component API (`className`, `interactive`).
- **The event is free.** Do not add ticket purchasing or "buy" language.

## Motion and accessibility

- Motion personality: crisp, springy, sticker-like. Hover/press 140–200ms, reveals
  600ms, marquee 34s, float 7s, burst rotation 30–140s.
- Animate transforms and opacity. Avoid layout animation and `transition-all`.
- `Reveal` (`components/ui/reveal.tsx`) returns a plain `<div>` under reduced motion —
  no hidden initial state, no observer. Keep that guarantee.
- Reduced motion must also stop `.ticker__track`, `.anim-float`, `.anim-twinkle`,
  `.anim-spin-slow`, `.nova__rays`, `.nova__ring`, `.nova__orbit`, `.nova-halo`, and
  hide `.nova-shock`.
- Real buttons/links, visible focus (`:focus-visible`), ~44px touch targets, one
  accessible name per control. Decorative layers are `aria-hidden` and
  `pointer-events-none`.
- Live regions: campus search count and passport status use `aria-live="polite"`.
- The mobile menu is a native `<dialog>`: Escape closes, background scroll locks via
  `html:has(.menu-dialog[open])`, focus returns to the trigger.
- Keep the fixed header from covering anchors: `scroll-padding-top` uses
  `--nav-height`.

## Verification loop

1. `pnpm typecheck`
2. `pnpm build` — check that all confirmed campus dossiers prerender
3. Run `pnpm dev` and inspect real pages in a browser. Builds stop the dev server;
   restart it after a build.
4. Check 360, 390, 768, 1024, 1280×640, and 1440 widths: no horizontal scroll, no
   clipped controls, no console errors.
5. Exercise: campus search, card → detail → back (SPA state preserved), FAQ accordion,
   passport stamp/reset, mobile menu + Escape, both 404 routes, and reduced motion.
6. Review actual screenshots; do not assume CSS renders as intended.

## Git

- GitHub: `https://github.com/sobatjumanji/jumanji-frontend` (`production` di checkout ini, public).
- Vercel project: `sobatjumanji/jumanji-frontend`, connected to the GitHub repo.
- Production: `https://jumanji.id` (Vercel-provided domain).
- Production and Preview environment variables are configured as normal, non-sensitive
  variables, per the project owner's preference. Never put their values in source,
  documentation, logs, or commits; `.env.example` lists the supported names.
- `PHOTO_PORTAL_ORIGIN` currently points to the production URL in both environments;
  preview deployments therefore fail the portal's same-origin check. Revisit this
  setting when configuring a custom domain or enabling the portal on previews.
- Vercel deployments pick up environment changes only after a redeploy.

**Do not commit or push without explicit permission.** Keep unrelated files untouched.

## Style

2 spaces, single quotes, no semicolons, trailing commas, ~100 columns. Components are
`export function`; local data and helpers are `const`. Match the surrounding file
rather than reformatting it.

## Still missing (do not fabricate)

- Final mascot artwork
- Coordinator names, booth numbers, Instagram handles
- Program studies per campus
- Final rundown and speaker names
- Documentation photos/videos
- Committee names and contact info
- Confirmed Instagram/email for the organizer

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
