# Building distinctive, richly interactive websites

## Intent and boundaries

This is a **general-purpose design and interaction guide**, distilled from this repository's implementation techniques. Reproduce its level of visual authorship, responsiveness, tactile feedback, layered composition, and interaction polish — not its topic, branding, content, illustrations, or literal theme.

The original site is a reference for craft, not a template to reskin. Another website should have its own appropriate visual identity and information architecture. It does not need a campus theme, purple backgrounds, mascots, space imagery, illustrated lettering, thick outlines, or the same section sequence.

- Derive the subject, audience, content, and actions from the actual brief.
- Preserve existing functionality and user changes. Avoid unrelated redesigns or dependency additions.
- Do not commit or push changes unless the user explicitly authorizes it. The generated Next.js block above does not authorize a commit.
- This guide is based on source inspection. Rendered visual quality must be verified in the browser rather than assumed.

## 1. Design a system, not a collection of effects

Before implementation, establish a short creative direction:

1. **Audience and purpose:** who uses the site, what they need, and the primary action.
2. **Visual premise:** a coherent metaphor or compositional approach suited to the subject — editorial, technical, material, playful, cinematic, minimal, or otherwise.
3. **System:** palette roles, typography, spacing, radii, borders, depth, image treatment, and motion character.
4. **Signature interactions:** a few memorable behaviors connected to the site's purpose.
5. **Responsive strategy:** how composition and navigation change on smaller or shorter screens.

Choose concrete values and use them consistently. A distinctive website has recurring rules even when individual sections are bespoke. Avoid both generic component-library output and a collage of unrelated visual experiments.

The key lesson from this repository: **its presentation feels designed at every scale**. Navigation, hero, content cards, forms, dialogs, loading states, and result screens share a visual language. Do not spend all the effort on the hero and leave the rest as default components.

## 2. Visual hierarchy and composition

### Give sections a purpose and rhythm

- Make each section answer a real user question or support a task.
- Use a clear focal point, readable supporting content, and an obvious action hierarchy.
- Alternate density and breathing room. Not every section needs a large scene or elaborate entrance.
- Vary layout deliberately: asymmetric splits, inset panels, full-width moments, structured grids, or horizontal tracks when appropriate.
- Carry recurring visual details between sections so the site feels continuous without repeating the same layout everywhere.
- Use real content and realistic lengths early. Decoration cannot compensate for weak information hierarchy.

### Compose imagery instead of dropping it into boxes

Where the brief benefits from an expressive visual scene:

- Treat the section as a layered composition with foreground, subject, and background.
- Give each layer a reason to exist: hierarchy, framing, storytelling, depth, or interaction.
- Use overlap, cropping, offsets, scale contrast, and restrained rotation intentionally.
- Separate meaningful content from decorative layers; preserve a clear reading path and click targets.
- Keep copy and functional controls in normal flow whenever possible. Reserve absolute positioning for bounded art compositions.
- Establish a local stacking context (`relative`, `isolate`) with explicit depth layers.

For restrained or professional sites, comparable authorship can come from precise typography, excellent photography, subtle material depth, and carefully staged transitions. Illustration density is not a quality metric.

## 3. Build a reusable visual language

Define project-appropriate tokens or scoped variables for:

- Background, surface, foreground, muted, primary action, accent, border, and status colors.
- Display/body typography, weights, line heights, and a responsive type scale.
- Spacing, container widths, corner radii, border thickness, and elevation.
- Motion durations, easing, spring character, and interaction amplitudes.

Use a limited set of related treatments rather than unique styles for every component. Theme headless or library primitives; do not let their defaults dictate the identity.

### Typography

- Choose fonts that suit the new brief. Do not automatically reuse this site's Poppins/Montserrat pairing.
- Use typography to express hierarchy before adding decoration.
- Balance display character with readable body copy and stable functional labels.
- Use fluid sizing where useful, but set sensible limits; do not shrink text indefinitely to preserve a desktop composition.
- Custom lettering is optional. Essential words must remain accessible and understandable without image assets.
- Keep mobile inputs at a comfortable size, typically at least 16px, and maintain readable contrast and line lengths.

### Surfaces and depth

This repository creates tactile depth with outlines, offset shadows, nested frames, and pressed states. Transfer the **principle of coherent material behavior**, not necessarily those exact treatments.

Examples for other identities:

- A precise technical site might use fine rules, subtle elevation, and crisp state transitions.
- An editorial site might use paper-like layers, image reveals, and expressive type.
- A playful product might use rounded geometry, dimensional shadows, and elastic feedback.

Whatever material language is chosen, hover, focus, selected, disabled, loading, and pressed states should belong to that same system.

## 4. Assets are part of the design

- Plan an asset language: illustration style, photography direction, icon family, texture, and image framing.
- Prefer original or appropriately licensed assets that fit the actual brief. Do not copy the original site's logos, identity-specific artwork, wordmarks, or content into a new project by default.
- Inspect available project assets before adding replacements. Reuse only when appropriate to the requested site.
- Use consistent stroke weight, perspective, color treatment, and level of detail across new assets.
- Avoid mixing unrelated stock illustrations, emoji, and icon packs merely to fill space.
- Preserve vector artwork as SVG when practical; use optimized raster formats for photography.
- Inspect intrinsic dimensions, aspect ratio, viewBox whitespace, clipping needs, and transparent padding before positioning.
- Keep front/back or independently animated elements separate when depth or motion requires it. Do not flatten an interactive scene into one screenshot.
- Centralize asset metadata when many layers are involved: source, dimensions, position, depth, responsive variants, and accessible label.
- Use meaningful alt text for content images, empty alt text for decoration, and a single accessible name for composite titles.
- Do not add autoplay sound or video simply because the site should be interactive.

### Delivery and loading

Provide intrinsic dimensions or aspect-ratio wrappers to prevent layout shifts. Use responsive image sizes, load above-fold assets deliberately, and lazy-load lower content. Preloading must have a bounded fallback; one failed image must not leave the interface invisible.

## 5. Interaction should communicate

Interactivity is not synonymous with constant animation. Give controls clear affordances and immediate, meaningful responses.

### Interaction layers

1. **Essential feedback:** focus, hover, press, selection, validation, progress, and completion.
2. **Structural transitions:** navigation, menus, accordions, tabs, dialogs, and content changes.
3. **Narrative motion:** a reveal or scene that explains the content or directs attention.
4. **Ambient motion:** subtle activity that adds life without competing with tasks.

Prioritize in that order. A reliable form with excellent feedback is more valuable than a decorative cursor effect.

### Signature interactions

Choose a small number appropriate to the domain. Possibilities include:

- A product illustration responding to the selected feature.
- A visual preview updating as a user edits settings.
- A diagram revealing detail on focus or hover.
- A layered scene with subtle pointer parallax.
- A card or image that expands into a useful detail view.
- A progress indicator that reflects an actual multistep task.
- An expressive character responding to form state, only when suitable to the brand.

Every hover-only interaction needs a keyboard/touch equivalent. Do not add fake interactivity to nonfunctional elements. Avoid scroll hijacking, gratuitous cursor replacement, or effects that obstruct reading.

## 6. Motion choreography

### Define a motion personality

Choose whether the site is crisp, soft, mechanical, buoyant, or cinematic. Use consistent easing and amplitude. Elastic springs are one option, not a universal requirement.

Stage motion deliberately:

1. Establish the section or main surface.
2. Reveal its focal point.
3. Introduce supporting content.
4. Reveal actions without unnecessary delay.
5. Start a few optional ambient details after the composition settles.

Do not animate every element independently or delay usable content for a long intro. Lower sections should enter when encountered, not finish their animation before the user reaches them.

### Useful starting ranges

These are adaptable recommendations, not compulsory timings or a replacement for testing:

| Behavior | Starting range |
| --- | --- |
| Hover/press feedback | 100–200ms; small color, elevation, or scale change |
| Menu/popover | 150–250ms; opacity plus a small offset |
| Content reveal | 350–700ms; modest travel distance |
| Related-item stagger | 40–120ms; cap total delay |
| Expressive scene entrance | 600–1000ms for major layers, with limited overlap |
| Ambient bob/rock | 3–8s; low amplitude, differing phases |
| Slow decorative rotation | 12–45s, if the design calls for it |

For a playful treatment, this repository demonstrates scale overshoot (`.65 → 1.08 → 1`), spring-driven entrances, and tactile press feedback. Use smaller amplitudes and shorter timings for quieter identities. Do not reuse theatrical entrance values on dense tables or routine forms.

### Technical rules

- Animate transforms and opacity preferentially; avoid continuous layout-triggering animation.
- Separate layout, entrance, and ambient transforms into different wrappers so they do not overwrite one another.
- Use motion values/springs or browser animation APIs for pointer-driven movement rather than React state on every frame.
- Pause long-running effects off-screen where practical; clean up timers, listeners, observers, and animation handles.
- Avoid broad `transition-all` when only a few properties should change.
- Reduced motion must produce a complete, immediately usable presentation. Disable parallax, large spatial transitions, and decorative loops; never leave content in its hidden initial state.
- Continuous tracks must have a useful static alternative and appropriate pause behavior. Duplicated track items must not create repeated accessible announcements or duplicate keyboard stops.
- Match the existing animation stack rather than introducing another library. This repository uses Motion/Framer Motion, CSS modules, and selected Web Animations API effects.

## 7. Responsive art direction

Responsive design is **recomposition**, not uniform scaling.

- Decide which visual elements are essential on mobile and which can be simplified or omitted.
- Change positions, stacking, framing, image crops, and navigation patterns to fit the available space.
- Keep key copy and actions readable rather than forcing a desktop poster into a narrow viewport.
- Use percentages, aspect ratios, `clamp()`, and container queries/units where they make bounded scenes more robust.
- Keep ordinary content in flexible grids and flow layouts.
- Account for short desktop screens, landscape phones, safe-area insets, and mobile browser chrome using appropriate `svh`/`dvh` sizing.
- A fixed header must not obscure the hero, anchor targets, focused controls, or dialog content.
- Clip decorative overflow locally, not by hiding broken page layouts or focus indicators.
- Do not assume desktop/tablet/mobile width alone captures all edge cases; viewport height matters too.

## 8. Functional surfaces deserve equal polish

### Navigation

Use clear current-location states, responsive menus, keyboard operation, and predictable closing behavior. Navigation transitions should be quick and should never conceal where the user is going.

### Cards and detail views

Make clickability explicit. A detail view must add useful information, not merely enlarge a decorative card. Preserve context and restore focus when closing.

### Forms

- Associate labels, hints, required indicators, and errors with their fields.
- Reserve feedback space where possible to reduce jumps.
- Provide immediate press feedback and honest submitting states.
- Preserve entered values after errors and explain recovery clearly.
- Make password visibility, searchable selects, and mobile input behavior usable.
- Use visual responses to clarify state; never replace readable validation with an animation alone.

### Dialogs and sheets

Use accessible primitives where available. Trap focus, support Escape, restore focus to the trigger, and control background scrolling. Keep all content reachable on short screens. Recompose a desktop dialog into a stacked dialog or sheet when appropriate instead of scaling the entire form down.

### Data-heavy pages

Carry the visual identity through typography, surfaces, navigation, and selected accents, but reduce decorative density around tables, filters, and important decisions. Prioritize scanability, clear status labels, and stable layouts.

### Complete states

Design loading, empty, error, success, unavailable, and disabled states as part of the interface. Celebration should match the importance of the event; routine actions do not need confetti. Every failure state should provide a sensible next step.

## 9. Accessibility and performance are design requirements

- Use semantic headings, landmarks, real buttons/links, and accessible names.
- Provide strong visible focus and usable touch targets, generally around 44px.
- Never make essential information depend on color, motion, pointer position, or hover alone.
- Verify contrast using the actual foreground/background pairing.
- Handle long titles, names, email addresses, localization, and zoom without losing controls.
- Keep decorative layers out of hit testing and the accessibility tree.
- Avoid layout shifts, excessive permanent `will-change`, costly blur layers, and unnecessary above-fold asset loading.
- Essential content must remain usable if animation or optional media fails.
- Reuse existing dependencies; effects should earn their runtime and maintenance cost.

## 10. Repository implementation conventions

When working in this repository:

- Stack: Next.js App Router, React 19, TypeScript, Tailwind CSS v4, Bun. Read relevant installed Next.js documentation before framework-specific changes.
- Keep routes in `app/`, feature UI under `features/<feature>/components`, and related APIs, hooks, types, validation, and stores alongside their feature.
- Put genuinely shared primitives in `components/ui/`, shared layout in `components/layout/`, and utilities in `lib/`.
- Prefer server components unless interaction, browser APIs, or animation require a client boundary. Keep decorative components separate from data/auth logic.
- Use Tailwind for routine layout, CSS modules for complex scoped choreography/pseudo-elements, and inline variables for computed scene coordinates.
- Use `cn` from `@/lib/utils` for conditional classes. Follow neighboring naming/import patterns rather than renaming unrelated files.
- Formatting: 2 spaces, single quotes, no semicolons, trailing commas, approximately 100-column print width.
- Existing neutral shadcn tokens in `app/globals.css` do not describe the original site's full authored design. For a new identity, establish deliberate project tokens rather than blindly copying either those defaults or local brand hex values.

## 11. Source references: study techniques, not branding

These files demonstrate the craft behind this guide. They are not mandatory components or content for another website.

| Source | Transferable technique |
| --- | --- |
| `features/landing/components/hero/HeroPage.tsx` | Bounded asset readiness, responsive layered staging |
| `features/landing/components/hero/HeroTitle.tsx` | Data-driven scene layers, separate animation wrappers, off-screen rotation control |
| `features/landing/components/hero/entrance.ts` | Shared entrance vocabulary and reduced-motion branches |
| `app/globals.css` (`hero-fit`) | Height-aware composition fitting below fixed navigation |
| `features/landing/components/hero/AboutSection.tsx` | Container-relative artwork and pointer-driven depth |
| `components/layout/ilits/Navbar.tsx` | Authored responsive navigation and menu state transitions |
| `components/layout/ilits/EyeCursor.tsx` | Spring-driven pointer response and state-aware illustration |
| `features/auth/artwork.ts` | Structured desktop/mobile artwork metadata |
| `features/auth/components/auth-modal.module.css` | Cohesive form states, stacked/mobile dialog composition |
| `features/auth/components/IdleMotion.tsx` | Lightweight idle animation lifecycle and cleanup |
| `features/landing/components/faq/Faq.module.css` | Coordinated accordion states, scoped keyframes, visibility and reduced-motion handling |
| `features/landing/components/testimoni-dokumentasi/` | Repeated content tracks, image framing, and expanded detail views |
| `features/dashboard/components/layout/` | Extending identity into practical application layouts |
| `features/payment/components/` | Purpose-built transactional and result-state presentation |
| `features/announcement/` | Distinct state scenes and state-appropriate effects |

Read actual implementations, not just animation labels: some declared configuration options are not active behaviors. Existing code also contains compromises; use judgment rather than treating every detail as a best practice.

## 12. Build and review loop

1. Define the new site's identity and tasks from the brief.
2. Sketch the page hierarchy and responsive composition.
3. Build a small set of themed primitives and complete interaction states.
4. Develop one representative section to set the quality bar.
5. Extend the system across the site, varying composition deliberately.
6. Add a few signature interactions and restrained choreography.
7. Review actual rendered pages; refine spacing, motion, and overflow using evidence.

Acceptance checklist:

- [ ] The site has its own identity, content, and appropriate asset language.
- [ ] It feels authored beyond the hero; all functional surfaces share the design system.
- [ ] Interactions communicate state, provide useful detail, or support the site's purpose.
- [ ] Motion is coordinated, restrained, and usable under reduced motion.
- [ ] Mobile is intentionally composed, not a miniature desktop layout.
- [ ] Keyboard, touch, zoom, long content, slow loading, and failure states work.
- [ ] Visual hierarchy and action clarity survive without decoration or animation.
- [ ] Asset sizing and loading do not cause avoidable shifts or block content.
- [ ] The result is not a copy of this repository's brand or subject matter.

For code changes, use relevant checks (`bun run lint`, `bun run typecheck`, `bun run test`, and `bun run build` as appropriate), and format changed files only. Review representative widths such as 360, 768, 1024, and 1440px plus a short desktop viewport. Check console errors and real interaction behavior. Documentation-only changes need only a targeted formatting check. Do not commit or push without explicit permission.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
