# BenZenE project handoff

## Current implementation

See [the project brief](PROJECT_BRIEF.md) for the Digital Manga × ASCII direction, colour table and deferred work. The site remains a single Next.js App Router page with TypeScript, Tailwind CSS 4, GSAP and ScrollTrigger.

- `app/layout.tsx` loads the three existing Google fonts and reads the saved theme before paint. The server default is light.
- `app/page.tsx` contains the theme control, WebGL2 ink spread, title docking, staggered skill reveal and section reveals. The control observes the root theme for its accessible state. The ink and crossfade paths share one preference update. Reveal start positions are clamped so the last heading can appear above the short footer.
- The same page contains the About copy, Eidolon data, screenshot and repository link, the ten existing skills with Simple Icons and Lucide Network, and the heading-only Contact section. The project link opens https://github.com/nullbenz/eidolon in a new tab.
- `app/globals.css` defines shared responsive layouts and typography, theme variables and interaction states. Both themes have a circular toggle. The artwork has no gradient mask. Old flower assets are unused.
- `public/art/shakti-hero.png` and `public/art/dark/luffy.png` are identical original files. Keep the separate image nodes for the current ink reveal. The real project screenshot is `public/art/eidolon-cli.png`.
- `components/PetalClicks.tsx` is unmounted. Preserve its sprite generation, adaptive quality, physics and pile code. Historical measurements below describe the previous active system.

## Verification

Run `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, then `pnpm start`. The build requires Google Fonts access. Inspect both palettes at 1440×900 and 390×844. Check storage on reload, ink in both directions, reduced motion, docking and undocking, all reveals, horizontal overflow, the GitHub destination and console errors. Contact has no interactive controls to exercise.

## Removed or abandoned; do not bring back

CHAOS mode and its toggle; top navigation bar; draggable floating project window; FolderFloat; Sakura.js and matter-js; Eidolon orb, flower petals and card-only rain; tech tags; “View Repository” text link; arrows in the Eidolon row.

## Owner preferences

Do exactly what was requested and add nothing unasked. Avoid AI-feeling additions. Keep prompts and code changes small, one change at a time. Verify at 1440×900 and 390×844 only unless a task explicitly requests other sizes. Never run git commands; the owner handles git. Ask before installing any dependency. Usage is limited, so keep work efficient. Find root causes instead of layering patches over symptoms.

## Historical particle measurements

- Petal pile lag was measured and fixed in Firefox production at 1920×1200. Before: 360 landings; every landing cleared/redrew the whole pile (last redraw drew 360 sprites); mean redraw path 5.46ms, worst 18ms; 570 measured RAF callbacks averaged 8.21ms, worst 38ms, 13 exceeded 25ms. After: 359 landings; after 300, 94 measured callbacks averaged 6.67ms, worst 13ms, none exceeded 25ms; at most 3 new pile sprites were drawn in a frame (code cap is 6). Landing bookkeeping averaged 0.031ms and peaked at 1ms; individual canvas draw calls averaged 0.153ms and peaked at 2ms. The old 0.85 CSS opacity and 52px canvas (44px pile plus 8px) were removed; alpha is drawn into sprites and the canvas is 44px high. No React state update occurs per click while the counter flag is false; the lifetime count is kept in a ref. Geometry is cached from ResizeObserver/resize and updated on scroll without a frame-loop layout read. The observed headless Firefox run emitted an SWGL software-compositor warning; Marionette refused navigation to `about:support`, so hardware-acceleration status is unverified. The wide-viewport air canvas is pinned to DPR 1; it was already DPR 1 in the test, so that cap made no measured difference.

## How to start

Read `AGENTS.md` and this handoff first, then inspect the relevant Next.js guide under `node_modules/next/dist/docs/` before code edits. Run `npm run dev` for development, `npm run build` for a production build, and `npm start` to serve the build. Do not install dependencies without asking the owner.
