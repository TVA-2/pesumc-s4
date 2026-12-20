# PESU Minecraft S4 website

A cinematic, scroll-driven one-page website for **PESU Minecraft**, the student-driven Minecraft and gaming community at PES University (Season 4 prototype).

The site presents the community as a single continuous journey: a tilted 3D opening title, a parallax night sky, and six full-screen sections (Who are we?, Server Features, World Showcase, How to Join, Creators, and Community). Instead of a conventional page, the viewport stays fixed while scrolling moves a master animation timeline through each scene.

Built with [TanStack Start](https://tanstack.com/start), React 19, TypeScript, GSAP + ScrollTrigger, Lenis, Tailwind CSS v4, and Vite.

---

## Features

- **One-page scroll journey** — a fixed full-screen stage driven by a tall invisible scroll track.
- **Opening sequence** — a slowly panning background, a tilted perspective title plane, and a separate title exit parallax.
- **Animated night sky** — three seeded star layers with different travel distances for depth/parallax.
- **Six animated sections** — stitched full-screen backgrounds with lagged, non-fading text layers that slide in and out.
- **Interactive “Who are we?” section** — responsive layout with the server IP, modpack actions, an in-page “View Mod Contents” popover, and three 3D community cubes (Discord, YouTube, Instagram) with independent face textures.
- **Physics-driven cubes** — drag or hover-proximity rotation, spring-damped return to rest, click-vs-drag detection, and a shared randomized auto-spin scheduler with acceleration and varying speeds.
- **Copyable server IP** — the persistent bottom-right IP displays `IP 000.000.0.0` and copies only the numeric address on click/tap.
- **Interactive scroll indicator** — clickable/draggable rail on the right edge that scrolls to the matching position.
- **Gesture-based snapping** — one wheel or touch gesture advances exactly one scene/resting stop.
- **Desktop + phone optimized scrolling** —
  - Desktop uses Lenis smooth scrolling with the `lenis/snap` plugin.
  - Phones use native CSS scroll snap with `scroll-snap-stop: always`.
  - Phone section transitions are forced to vertical-only motion.
- **Navigation menu** — a command-block button unfolds a 3D menu that jumps directly to any section.
- **Loading screen** — a Minecraft-style “world generation” canvas animation that waits for key assets and fonts.
- **Reduced-motion support** — skips smooth scrolling/snapping and shows scene changes instantly.
- **Refresh reset** — a fresh load always returns to the opening scene; later rebuilds preserve scroll position.
- **Accessibility-aware layers** — inactive sections are marked `inert`, decorative visuals are hidden from assistive tech, and keyboard/focus styles are included.
- **Reusable shadcn/Tailwind UI primitives** — available under `src/components/ui`.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | TanStack Start + TanStack Router (file-based routing, SSR) |
| UI | React 19, TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS v4, custom CSS tokens, `tw-animate-css` |
| Animation | GSAP 3 + ScrollTrigger, Lenis + `lenis/snap` |
| Data fetching | TanStack Query (provider installed at root) |
| Testing | Vitest + Testing Library + jsdom |
| Linting/formatting | ESLint, Prettier |
| Deployment target | Nitro build via Lovable’s Vite config (Cloudflare-compatible default) |

---

## Getting Started

### Requirements

- Node.js 20+ recommended
- npm (or Bun; lockfiles for both are present)
- Git

### Install and run

```sh
git clone <this-repository-url>
cd <repository-name>
npm install
npm run dev
```

Open the local Vite URL shown in the terminal.

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Production build |
| `npm run build:dev` | Development-mode production build |
| `npm run preview` | Preview the production build |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run lint` | Run ESLint across the repository |
| `npm run format` | Format files with Prettier |

---

## How the Scroll Experience Works

The site is not a normal vertically flowing page. Its architecture is:

```text
scroll position
  └─▶ ScrollTrigger progress (0 → 1)
        └─▶ master GSAP timeline playhead
              └─▶ transforms/opacity of scene layers
```

### 1. Stage and scroll track

`src/components/experience/Experience.tsx` renders:

1. A fixed `<main class="stage">` containing every visual scene layer and the scroll indicator.
2. A tall, mostly empty `<div class="scroll-track">` that provides the actual scrollable height.
3. Fixed overlays: navigation menu, persistent server IP (bottom-right), and loading screen.

Timeline durations are measured in **screens of scrolling**: `1` means one viewport height. The track height is `(schedule.total + 1) * 100vh`, giving one extra viewport so the full timeline can be scrubbed.

### 2. Master timeline

`src/experience/buildMasterTimeline.ts` builds one paused GSAP timeline that:

- exits the opening background and title,
- drifts the night-sky star layers,
- reveals the “Who are we?” environment with a soft masked edge,
- transitions each section background and text layer,
- moves the scroll indicator dot.

Only GPU-friendly transforms and opacity are animated. Components add `data-anim="..."` attributes, and the timeline looks those elements up inside the stage.

### 3. Scene schedule and snap stops

`src/experience/sceneSchedule.ts` converts config durations into exact timeline positions:

```text
0
├─ opening exit ─────────▶ openingEnd
│   ├─ night sky drift ──▶ nightEnd
│   │   └─ environment reveal ─▶ "who" at rest
└─ each later section: transition ─▶ rest
```

`computeSceneSchedule()` is the single source of truth for the timeline builder, navigation jumps, and snap stops.

`snapStopsOf(schedule)` returns resting timeline positions:

```ts
[0, openingEnd, nightEnd, ...sectionRestTimes]
```

This gives the opening exit and night drift their own stopping points, preventing a single gesture from rushing through all three scenes on the way to the first section.

### 4. Desktop scrolling

On desktop, when reduced motion is off:

- `Lenis` provides smooth wheel scrolling.
- The `lenis/snap` plugin is configured with:
  - `type: "lock"` — every gesture lands on exactly one stop,
  - `debounce: 0`,
  - fixed snap duration (`SCROLL.snapDurationSeconds`),
  - `easeOutCubic` easing for a smooth decelerating arrival.
- Lenis is driven from GSAP’s ticker so scrolling and animations update in the same frame.
- Snap points are rebuilt whenever ScrollTrigger refreshes (for example on resize).

### 5. Phone scrolling

Below `640px` (`BREAKPOINTS.mobile`):

- Lenis and Snap are not created.
- Native browser scrolling is used, driven by ScrollTrigger.
- Invisible `.scroll-stop` markers inside `.scroll-track` align with each snap time.
- CSS enables `scroll-snap-type: y mandatory` on `html` and `scroll-snap-stop: always` on every stop.
- Section transitions are forced to `{ x: 0, y: 1 }` through `resolveEnterFrom(..., verticalOnly)` so phone transitions remain vertical-only.

The opening background pan remains horizontal on phones.

### 6. Loading lock

While the loading screen is visible:

- Lenis is stopped,
- Snap is stopped,
- `document.documentElement.style.overflow` is set to `hidden`.

When loading completes, scrolling and snapping resume.

### 7. Navigation jumps

`jumpToSection(id)` converts a section’s rest timeline position into a scroll position, fades in a full-screen veil, jumps immediately (via Lenis on desktop or `window.scrollTo` on phones), refreshes ScrollTrigger, and fades the veil back out. Optional focus targets are focused after arrival.

### 8. Reduced motion

When `prefers-reduced-motion: reduce` matches:

- Lenis/Snap are bypassed,
- background pan is not created,
- scene transitions and opening exit become instant/non-moving,
- CSS scroll snapping is not needed because smooth scroll locking is disabled.

The preference is read live and updates if the user changes it.

---

## Project Structure

```text
.
├── public/
│   └── fonts/, favicon, etc.
├── src/
│   ├── assets/
│   │   ├── *.asset.json          # Asset metadata/references
│   │   └── index.ts              # Central ASSETS map
│   ├── components/
│   │   ├── experience/
│   │   │   ├── Experience.tsx    # Page shell, overlays, loading state
│   │   │   ├── OpeningScene.tsx  # Background + tilted title layers
│   │   │   ├── NightSky.tsx      # Star layers
│   │   │   ├── LoadingScreen.tsx # Canvas world-generation loader
│   │   │   ├── NavigationMenu.tsx
│   │   │   ├── MinecraftCube.tsx # Interactive 3D community cube
│   │   │   ├── ModContentsPopover.tsx # In-page mod contents overlay
│   │   │   ├── SectionPanel.tsx  # Shared section background/text shell
│   │   │   ├── ScrollIndicator.tsx # Clickable/draggable right-edge rail
│   │   │   ├── PersistentServerIp.tsx
│   │   │   ├── CopyableIp.tsx
│   │   │   └── sections/         # Six section components
│   │   └── ui/                   # shadcn-style reusable UI components
│   ├── config/
│   │   └── experience.config.ts  # All motion, timing, and scroll tuning
│   ├── content/
│   │   └── site.content.ts       # All copy, links, creators, features
│   ├── experience/
│   │   ├── buildMasterTimeline.ts
│   │   ├── sceneSchedule.ts
│   │   ├── sceneSchedule.test.ts
│   │   ├── starfield.ts
│   │   └── useExperience.ts      # Lenis, ScrollTrigger, snap, navigation
│   ├── hooks/
│   │   ├── use-is-narrow-screen.ts
│   │   ├── use-prefers-reduced-motion.ts
│   │   ├── use-copy-to-clipboard.ts
│   │   └── use-mobile.tsx
│   ├── lib/
│   │   ├── error-capture.ts
│   │   ├── error-page.ts
│   │   ├── lovable-error-reporting.ts
│   │   └── utils.ts
│   ├── routes/
│   │   ├── __root.tsx            # Root shell, meta, fonts, error/404
│   │   ├── index.tsx             # Home route rendering <Experience />
│   │   └── README.md             # TanStack file-route conventions
│   ├── styles/
│   │   └── experience.css        # Stage, scene, section, nav, loader styles
│   ├── styles.css                # Tailwind v4 entry + design tokens
│   ├── test/
│   │   ├── app-routing.test.tsx
│   │   ├── section-directions.test.ts
│   │   └── setup.ts
│   ├── routeTree.gen.ts          # Auto-generated; do not edit
│   ├── router.tsx
│   ├── server.ts                 # SSR entry wrapper/error normalization
│   └── start.ts                  # Start middleware (error + CSRF)
├── vite.config.ts
├── vitest.config.ts
├── eslint.config.js
├── tsconfig.json
└── package.json
```

---

## Customization Guide

### Motion, timing, and scroll tuning

Edit `src/config/experience.config.ts`.

Key groups:

- **`LOADER`** — minimum load time, finish hold, fade duration, timeout, repeat-visit skip.
- **`OPENING`**
  - `pan`: direction, travel distance, pass duration, loop mode.
  - `title`: perspective, tilt, vanishing point, vertical position.
  - `exit`: scroll duration, title delay, background/title travel distances.
- **`NIGHT`**
  - night sequence duration and first environment reveal duration,
  - soft-edge height,
  - mobile star density factor,
  - random seed,
  - star layer counts, sizes, opacity ranges, and parallax travel.
- **`SECTION_ORDER`** — section order and desktop arrival directions.
- **`SECTION_TRANSITION`**
  - `holdDuration`: dead scroll between sections (`0` currently).
  - `duration`: scroll distance per section transition.
  - `contentLag`: text delay for parallax.
  - `ease`: GSAP transition ease.
- **`SCROLL`**
  - `smoothness`, `wheelMultiplier`, and `snapDurationSeconds`.
- **`WHO_LAYOUT`** — desktop and mobile offsets/padding and cube sizes/gaps for the “Who are we?” section.
- **`NAVIGATION`** — icon size, menu unfold/stagger, jump veil fade.
- **`SCROLL_INDICATOR`**, **`PERSISTENT_IP`** — overlay geometry (persistent IP uses `bottomOffsetPx` and `edgeOffsetPx`).
- **`BREAKPOINTS.mobile`** — phone breakpoint used by stars, scroll snapping, and vertical-only transitions.

Timeline durations are in **screens of scrolling**, so increasing a value makes that sequence take more scrolling distance (slower/longer).

### Copy and links

Edit `src/content/site.content.ts`:

- `SERVER`: server IP and Discord/modpack/social URLs.
- `OPENING_TITLE`: two-line title.
- `WHO`, `FEATURES`, `WORLD`, `JOIN`, `CREATORS`, `COMMUNITY`: all section copy and lists.
- `NAVIGATION_LINKS`: menu labels, target sections, and optional focus target.

Components render from these objects, so most content changes require no component edits.

### Images and assets

`src/assets/index.ts` is the single asset map used by components. Replace an image by updating the matching entry or asset file and its export. The opening background, “Who are we?” background, and command-block icon are placeholder assets carried over from the Season 3 site.

Community cube faces live under `src/assets/cube/` in separate sets:

- `src/assets/cube/discord/`
- `src/assets/cube/youtube/`
- `src/assets/cube/instagram/`

Each set has six face textures (`front`, `back`, `left`, `right`, `top`, `bottom`). Discord currently reuses `discord/front.png` for its front, back, left, and right faces. Update the imports in `src/assets/index.ts` if you change a face file format.

### Colors, fonts, and styling

- Global design tokens, colors, and font variables: `src/styles.css` (`:root` / `.dark`).
- Scene-specific layout and visual styles: `src/styles/experience.css`.
- Fonts are loaded in `src/routes/__root.tsx` (Poppins from Google Fonts, Minecraft and Minercraftory local files in `public/fonts`).

### Routes and metadata

- Home page route, title, and meta tags: `src/routes/index.tsx`.
- Root HTML shell, global meta, preloads, 404, and error UI: `src/routes/__root.tsx`.
- `src/routeTree.gen.ts` is auto-generated and should not be edited manually.
- Add new pages as files under `src/routes/` following `src/routes/README.md`.

---

## Testing

Tests use Vitest with jsdom and Testing Library:

- `src/experience/sceneSchedule.test.ts` — verifies schedule timing, first-section reveal, section order, and snap stop positions.
- `src/test/section-directions.test.ts` — verifies desktop directions and phone vertical-only transitions.
- `src/test/app-routing.test.tsx` — verifies `/` resolves to a real route rather than the root fallback.

Run:

```sh
npm test
npm run lint
npm run build
```

---

## Accessibility and Performance Notes

- Inactive section panels receive `inert`, so off-screen controls do not receive keyboard focus or screen-reader navigation.
- Decorative images and backgrounds are `aria-hidden` or empty-alt.
- The loader exposes a `role="status"` progress message and accessible canvas label.
- `prefers-reduced-motion` disables smooth scroll snapping, background pan, sliding transitions, and cube auto-rotation/drag motion.
- Community cubes remain links for keyboard users, suppress accidental navigation after drags beyond the threshold, and use pointer capture with `touch-action: none` for touch rotation.
- The scroll indicator and copyable IP are keyboard-focusable controls with visible focus styles.
- Motion relies on transforms and opacity for GPU compositing.
- Star counts are reduced on phones; mobile window resizes are ignored by ScrollTrigger to avoid address-bar jumps.
- Refresh scroll restoration is disabled via `history.scrollRestoration = "manual"` and initial setup explicitly scrolls to the top.

---

## Lovable and Deployment Notes

This project is connected to [Lovable](https://lovable.dev/projects/098478a9-0ce3-4720-aa9e-84c1313311c7).

- Prefer making project-level configuration, copy, and asset updates in the repo or Lovable editor as appropriate.
- Commits pushed to the connected branch sync back to Lovable; avoid force-pushing or rewriting already-pushed history.
- Keep database schema files (`supabase/migrations/`, `drizzle/`) managed through Lovable rather than manual edits.
- Do not edit auto-generated files such as `src/routeTree.gen.ts`.
- The Lovable Vite/TanStack config already sets up TanStack Start, React, Tailwind, path aliases, Nitro, and environment injection. Avoid adding duplicate plugins or custom compression, and avoid setting `ssr.external` / `resolve.external` in `vite.config.ts`.
- Production responses are compressed at the hosting edge; do not add response compression in server code.
