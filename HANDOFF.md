# BenZenE handoff

Read AGENTS.md and the relevant installed Next.js guides before edits. Use pnpm. No Git commands, dependency changes or deployment without owner direction. Keep benv3 untouched.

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
