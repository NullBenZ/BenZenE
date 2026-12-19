# BenZenE handoff

Read AGENTS.md and the relevant installed Next.js guides before edits. Use pnpm. No Git commands, dependency changes or deployment without owner direction. Keep benv3 untouched.

**Current implementation** is described under Fine pixel revision below. Earlier notes describe archived stages. Use the newest section for tuning, verification and limitations.

## Implementation map

- `app/layout.tsx` loads Hanken Grotesk and DM Mono, applies saved `benzene-theme` before paint and defines social metadata. Change `--font-display` and `--display-weight` in `app/globals.css`. Both hero layers share a lossless WebP. The original PNGs remain.
- `app/page.tsx` owns copy, Eidolon, theme controls and GSAP. INK_CONFIG sets 1.25 s ink, 0.8 s portrait travel, shader parameters and 0.6 resolution scale. WebGL failure uses a 300 ms crossfade. Reduced motion uses 200 ms. The title docks over 60% of hero height. Section reveals scrub between 98% and 70% viewport positions.
- `components/story/ScrollStory.tsx` maps native scroll to ink, split, assembly and camera phases. DPR caps at 1.5. `portrait.ts` caches actual image brightness glyphs and seeded paths. `world.ts` builds the island and garden with pre-shaded tiles. `geometry.ts` projects faces. The garden renders on intersection and resize. If Canvas 2D fails, decorative scenes drop out and HTML remains.
- `components/skills.ts` orders 27 main and 4 crafting positions. Use null for gaps. Rust is learning. Equipment, hotbar and output stay empty. `Inventory.tsx` and `inventory.css` overlay the supplied frame on a 176 × 166 coordinate grid. Set skills.skin to a local 64 × 64 classic four-pixel-arm PNG under public. `story/player.ts` supplies the original dark cobalt fallback, interpolation and rotation limits.
- `components/contacts.ts` accepts profile URLs and a mailto link. Empty entries stay hidden. GitHub uses the existing Eidolon repository owner. Confirm the profile and supply LinkedIn, Discord and email. No prior clipboard handler was found.

## Flowers

`components/PetalClicks.tsx` keeps the existing two-canvas physics. Desktop and phone bursts are 5 and 3, active limits 80 and 42, piles 40 and 32 px. CLICK_INTERVAL is 150 ms. MAX_STORED is 500. LANDINGS_PER_FRAME is 6. Motion, DPR and adaptive quality constants are grouped at the top. Reduced motion disables spawning.

`components/flowers.ts` holds the 40 IDs, weights and independent ENABLE_FLOWER_COLLECTION and ENABLE_WITHER_SECRET flags. Disable both to turn off discovery. `FlowerCollection.tsx` consumes successful spawns from trusted clicks without rerolling. It stores only unique IDs in benzene-flowers, with in-memory fallback. The Wither Rose ID suppresses repeat notifications. With collection disabled, the secret alone remembers only that ID. Clear the key and reload to reset. The native dialog opens at the footer.

## Publication

Set SITE_URL before building for canonical, social and sitemap URLs. See README.md for commands. The original torchflower design supplies the favicon. The preview uses the light hero. No domain, deployment or accounts were created.

Review public/flowers/SOURCES.md. The 25 extracted sprites lack redistribution documentation. Confirm rights for the supplied inventory frame, manga illustration and derivatives, project screenshot and unused artwork under public before publishing. Review logo usage terms. Backups in public are served too.

## Verification on 2026-12-18

pnpm lint, pnpm exec tsc --noEmit and pnpm build passed. Production Chromium checks covered the five requested sizes, both ink directions, saved themes, mid-scroll docking, anchor navigation, restoration, reverse scroll, inventory focus and tap, mouse tracking, collection dismissal and persistence, reduced motion, blocked storage and unavailable canvas. No console errors were captured. Both GitHub URLs returned 200. Unknown routes returned 404.

The original /tmp scripts were absent. Replacement scripts /tmp/story.mjs (Firefox baseline), /tmp/probe.mjs and /tmp/stress.mjs (Chromium) and /tmp/benzene-review/ screenshots are temporary. ASCII frames at the same position matched pixel for pixel. A deterministic 10,000-roll sweep returned 5500, 2800, 1200, 450 and 50 by tier. Mocked Wither rolls triggered once across reloads.

Headless Chromium with SwiftShader at 1440 × 900 measured median 16.7 ms, p95 49.9 ms and peak 83.4 ms between animation frames over 129 scripted scroll intervals. Some frames dropped. Real Intel Arc performance, physical touch and screen reader behaviour remain unverified.

A 126-click stress run counted 570 pile draws. Five canvases remained mounted. After forced garbage collection, JS heap measured 4.29 MB initially, 4.66 MB midway and 4.73 MB at the end. This is a short-run observation.

## One world, two perspectives
M1. Inspected app, skills, inventory, flowers, ink and contact data. Retain original page as app/previous.tsx. No attached two-panel or window references available in this session. No verified experience data. Three.js 0.187 added through pnpm.
M2. components/world/path.ts holds paths and timing. studio.ts batches static geometry and contour segments. Direct Three.js keeps React out of the render loop.
M3 exterior. Layered procedural cylinder paintings, tiled skyline geometry, clothesline and bubbles in hills.ts. No external textures.
M3–4. Attic wall has a true circular hole. Desk, screen, keyboard, notebook, roof, props and board share coordinates. Batched geometry, drawn town layers, lambert lighting and local warm/cool lights.
M5. cast.ts contains original ink cutouts with separate head, lids, ears, paw and tail joints. Provisional planar rigs. Replace with modeled assets at the group origins.
M6–8. Engine and both camera paths wired. Native click emitter supports physical keyboard activation and independent letter bursts. Theme commits dispatch a synchronous paint event.
M9–14. Journey.tsx uses actual About, Inventory, Eidolon screenshot, GitHub, collection and particles. Empty contact fields stay hidden. No experience stop. Physical page bends on approach. Monitor samples screenshot via portrait.ts.
M15–16. Ink and persisted preference reused. Mobile camera FOV and HTML layout, static fallback, keyboard jump navigation and development controls staged. Awaiting browser review.
M17–18. Initial Chromium review found inherited h1 width cap, duplicate screen, missing flower root, garden occlusion and dim moon. Adjusted visuals, petal selector, ambient scheduling and software DPR. Recheck production.
M18 integration. /dev/world verified on desktop Chromium with both scroll paths. Corrected chair occlusion and lifted Contact. Homepage now uses Journey, /dev/previous retains comparison. Both lab routes guarded.

## M19 · Current architecture

The implementation map above describes the archived version. Run pnpm dev on port 3035. The homepage and /dev/world share components/world/Journey.tsx. /dev/previous uses app/previous.tsx, which still owns projects and ThemeControls. INK_CONFIG controls ink. The benzene:theme event repaints under full coverage. Native section heights and path.ts rests drive progress. Reverse scroll evaluates the same path. Add project data to projects and update the monitor sampler in attic.ts to match. Only GitHub is populated.

engine.ts owns the perspective camera, resize, frame loop and disposal. studio.ts merges static geometry by vertex colour with separate contour lines. hills.ts paints sky, layered town cylinders and moving bubbles. attic.ts builds the wall, roof, desk, bedside furniture, terrace and lighting. Adjust hemisphere, sun and point light parameters there. cast.ts groups separate original planar drawings for the two characters. Replace person and cat children with authored geometry at their current local origins, then retarget head, paw, eyelids and tail transforms. Window lies at Z=0. Outdoors is negative Z. Desk faces positive X. Test camera clearance in both directions.

Static hero exports live in public/world-day.webp and world-night.webp. Social preview is public/window-social.png. Previous assets preserved. Inventory, contacts, skills, flower permissions, weights and flags follow the earlier map. No verified Experience records, public origin or additional contacts supplied. The two-panel reference was unavailable. Cutout characters remain provisional, with limited side views and simplified hand poses. Improve the roof and window materials, foreground flowers and cast anatomy after visual review. No physical Intel Arc or touch measurements. Synthetic software WebGL is slow. Ambient drawing runs at 30 Hz maximum on hardware and 2 Hz on detected software rasterizers, with scroll updates independent. Debug render counts measure rendered frames, including idle throttling.

Verification. pnpm lint, pnpm exec tsc --noEmit and pnpm build passed. Chromium SwiftShader screenshots in /tmp/benzene-world-review at 1440×900, 1920×1200, 1280×800, 390×844 and 360×800 in both themes. Width checks passed. Captured collection, blocked WebGL and reduced motion. Theme commit stayed at scrollY 1485. First desktop pass measured 6–43 draw calls, about 62k–63k triangles and 2–7 rendered FPS under software emulation before idle throttling. This is not a hardware benchmark. No console exceptions on completed probes. The first matrix process ended before fallback checks, which a second probe completed. Static style checker flags the visually hidden Projects heading as decorative. Retain it for assistive technology. Review reverse movement, GPU memory, physical touch and keyboard with a screen reader before publication.

Production hardening. Conditional Debug export removes the camera controls from production JavaScript. Both guarded route outputs contain Next 404 responses. A development check with asynchronous module import triggered Next instant-navigation validation. Restored synchronous import and retained the production export guard.

## Fine pixel revision · baseline inspection
Reviewed both live routes and frame sequences in /tmp/benzene-fine-review/before. The old paw and ear planes pivot, lids switch abruptly, seated elbow floats, and the camera pulls into the head. Software rendering caps ambient updates at two per second and loses most elapsed time. The whole 56k triangle room renders even above the notebook. Preserve the archived portfolio and all of its dependencies.

P1 · Re-inked the cat and student as single pose drawings per actor. Timed glances, spine motion, lids and asymmetrical ears replace hinged pieces. The camera interpolates pitch and unwrapped azimuth with time-weighted tangents. Inspect the desk approach and contact framing again after shading.

P2 · The shared solid material prints in output space with static ordered dithering and seeded paper grain. Development controls include artwork sample density, dither, ink width, grain, contrast and colour steps. Partitioned the architecture for frustum culling and removed MSAA.

P3 · Removed inventory, collection and petal emission from the active route. Their source and assets remain required by the archived route. Tap a folded crane on the sill, desk, notebook or roof for a single wing response. No counters or storage.

P4 · The two notebook canvases are drawn in ink.ts and printed directly onto the bent paper in notebook.ts. Sketchbook.tsx provides matching focus targets, portrait page selection and static fallback. Verified skill names still come from skills.ts. Draw new glyphs and sketches in ink.ts for future additions.

P5 · Painted new sky layers, fine fabric hems, wind, birds, leafy planters, panelled sill, desk wear, soft desk shadows and cable. Baked two vertex palettes including the lamp and monitor. Native one-pixel line primitives are the default. The wider pen is a development option.

P6 · At both portrait sizes screenshots exposed the lamp covering Languages. Moved the shade farther back on the desk. A paused camera could retain the alert cat at Contact because the cel had been culled. Invalidate on visibility changes as well as pose changes. The second pass confirmed unobstructed handwriting and the resting cat at both portrait sizes.

### Current implementation and checks

Run `pnpm dev --hostname 127.0.0.1 --port 3035`. Open /, /dev/world or /dev/previous. The previous portfolio source still supplies ThemeControls and projects. The archive still needs the inventory, skill icon dependency, flower code and assets. The shared favicon is now a crane. The original is saved as public/flowers/archived-favicon.ico. Do not remove legacy assets until the archive is decoupled.

- Camera anchors, section hold lengths, exposure and printing defaults live in components/world/path.ts. Azimuth is unwrapped before interpolating. The lens looks down along negative Y with +X at the top of the notebook. Keep a small nonzero horizontal aim. The two routes meet above the same desk. Visible paper coordinates also drive the HTML hit targets.
- engine.ts owns the renderer, animation clock, pointer picking, camera and disposal. studio.ts batches geometry by spatial cell, bakes per-vertex sunlight and lamplight in illuminate(), and prints solid surfaces using screen-stable noise. Dots can be disabled separately. The software path caps the automatic drawing buffer near 600k samples. Light movement runs up to 30 Hz on hardware and 10 Hz on detected software, with scroll handled independently. Hidden tabs pause. The stationary notebook and monitor sleep between changes.
- attic.ts owns the connected frame, furniture, lamp and ASCII sampler. hills.ts draws the skyline, houses and clothesline, cranes.ts builds the four interactive folds. cast.ts draws complete poses onto transparent cels. Replace each cel with a model at the same floor or sill height, preserve the pointer target and retest the return path. Cel profiles and the student's desk arm still have limited depth at oblique angles. The breathing, idle glances and ear intervals vary between runs. With the page open, the cat rests off camera and is already curled up on the return.
- ink.ts uses hand-lettered strokes, drawn illustrations and the existing verified data. Changes to the skill list require matching artwork, glyphs and row placement. The renderer has a separate left study and front crane drawing. The leaf curve integrates its tangent from the binding. No level numbers or new skill claims.
- Browser review in headless Chromium with SwiftShader at 1920×1200, 1536×864, 1280×800, 768×1024 and 390×844, both themes. Also tested a 2× mobile display, tuning variations, tab focus, direct links, history, simultaneous letter pops, theme position, portrait page changes, reduced motion and a fresh document with WebGL2 unavailable. No console errors on final runs. Production returned 404 for both development routes.
- `pnpm lint`, `pnpm exec tsc --noEmit` and `pnpm build` passed. The metadata origin still defaults to localhost without SITE_URL. Set the actual origin only when ready to publish.
- The local benchmark advanced the entire 1280×800 route in 41 animation callbacks and timed the first GL draw at each distinct rendered scroll offset. Both versions submitted 35 distinct offsets. Day went from 9.5 to 15.9 submissions/s and night from 10.6 to 18.2. Final median gaps were 32 and 24 ms, with long stalls of 244 and 185 ms near the slow end. The final Contact frame took 44/62 draws and 20,950/24,164 triangles at 979×612. Estimated cumulative RGBA texture storage, including mip levels after both themes, fell from 242 to 130 MiB. This excludes render buffers and JS memory. Separate homepage instrumentation observed zero React commits during scroll. A small timer-query sample during tuning reported median CPU submissions of 3.2/1.3 ms and software GPU times of 127/139 ms. Submission frequency is not displayed FPS. Neither 30 nor 60 FPS is established. No Intel Arc, physical touchscreen or screen-reader test. Next performance task is a hardware trace through the window and page turn, then review the oblique desk pose and edge aliasing on that display.
- Review files are local and temporary, under /tmp/benzene-fine-review. compare.jpg places the old and new states side by side. before and after contain original browser captures. light-scroll.mp4, dark-scroll.mp4 and the cat clips are fixed-rate assemblies of sequential review frames, not real-time performance recordings. The review sequences precede final pose and shade adjustments. Use the numbered viewport captures and light/dark turn, approach and notes frames for the later visuals.
