# BenZenE: Project Brief

## 1. What this is
BenZenE is my personal developer portfolio and creative playground. I'm a second-year CS student who builds things, works with Linux and C/C++, and explores networking and security.
It must feel personal and designed, never like a template or an AI-generated portfolio.

## 2. Direction

Digital Manga × ASCII. Keep one portfolio with two palettes, the same content and identical type in both. Use the manga illustration, asymmetrical text, aligned rules and compact monospace details to establish the direction. A small patch of halftone sits behind the hero, and two corner rules frame the project screenshot. Reserve larger ASCII animations, voxel environments, final artwork and type selection for later.

## 3. Colour and typography

| Role | Graphite / Ivory | Ink / Cobalt |
| --- | --- | --- |
| Background | `#E7E5DF` | `#000000` |
| Text | `#171717` | `#E5E7ED` |
| Secondary text | `#303030` | Inherits primary |
| Surface | 6% text mixed into background | `#181818` |
| Accent | `#D65B3D` | `#5279D5` |

`app/globals.css` defines the palette, mixed muted text, borders, small accent text and control fills. Keep the two shader background variables as six-digit hex colours. Use Fraunces for display type, Hanken Grotesk for prose and DM Mono for project numbering and skills. Keep the name in mixed case.

## 4. Page composition

- Keep the split hero, “Shakti.” and “Somewhere between building and breaking things.” The title docks on scroll and returns on reverse scroll. The circular theme control stays in the upper right.
- Both hero layers use the previously generated transparent `public/art/shakti-cutout.png` for review. The illustration differs in fine details from the untouched backups `public/art/shakti-hero.png` and `public/art/dark/luffy.png`.
- About pairs a larger quote and accent phrase with narrower body copy. Projects pairs a large Eidolon CLI screenshot with the index, title, GitHub link and original description. Both stack on phones.
- Skills lists Git, JavaScript, Python, Rust (learning), C, C++, Linux, HTML, CSS and Networking in compact rows.
- Contact is a heading followed by an empty footer with a rule. No contact destinations, forms or clipboard handlers exist in this version.

## 5. Theme behaviour

First visits use light mode. The root layout restores a saved dark preference before paint. The theme control updates `benzene-theme` in local storage on theme commit, including the crossfade fallback. If storage is blocked the control still works for the current page.

## 6. Motion

- Theme transitions use a temporary fixed WebGL2 canvas and one full-screen triangle with a domain-warped noise field, radial fibers, four merging droplets, and a pooled edge rim. `INK_CONFIG` in `app/page.tsx` contains INK_DURATION (5s), HERO_MORPH_DURATION (0.8s), FRONT_WOBBLE (0.9), FINGER_STRENGTH (0.18), EDGE_SOFT (0.01), DROPLET_COUNT (4), RESOLUTION_SCALE (0.6), and the conservative FRONT_RANGE. Theme fonts and hero art are decoded before the linear ink animation starts. At full coverage, the existing dark hero image is temporarily moved above the ink and moves directly from a centered portrait frame into `#hero-art-slot` while the ink fades. It is then restored to its original DOM position and styles. Scroll and site click effects unlock after both animations complete. WebGL failure or context loss falls back to a 300ms crossfade; reduced motion uses a 200ms crossfade.
- The hand/fist cutscene, its timeline, Skip and Escape controls, `PLAY_EVERY_TIME`, preload logic, CSS, and hand/fist assets have been removed. There were no cutscene video files, `<video>` element, or dedicated `public/video` folder in the project.
- The referenced `ink-bleed-theme-changer` repository has an MIT `LICENSE`; its code was not copied.
- `components/PetalClicks.tsx` uses the existing canvas simulation for click-triggered transparent pixel flowers. Both themes use gravity, rotation and an incremental pile at the page bottom. Sprites retain their original colours in both themes. Rarity weights are in `components/flowers.ts`. Reduced motion disables both canvases. See HANDOFF.md for tuning.

## 7. Removed or abandoned

Do not bring these back: CHAOS mode and its toggle, the top navigation bar, the draggable floating project window, FolderFloat, Sakura.js, matter-js, the Eidolon orb and petal flower, tech tags, the “View Repository” link, and arrow icons in the Eidolon row.

## 8. Owner preferences

- Do only what is asked; add nothing of your own. Avoid additions that feel AI-generated.
- Make small changes, one at a time.
- Verify only at 1440×900 and 390×844.
- Do not run git commands; the owner handles git.
- Ask before installing or uninstalling dependencies.
- Be efficient because usage is limited.
- Find root causes instead of patching symptoms.
- Keep prompts and explanations concise; the owner reported system lag during a long prompt.

## 9. Pending

- Review the transparent cutout before choosing final artwork.
- Confirm contact destinations before wiring actions.
- Historical end-of-project reminders include revisiting the portfolio year labels and particle counter after the new direction is approved.
- Before publishing: compress images (the cutout is about 2.2 MiB); verify/finalize the existing page title, description, and `app/favicon.ico`, and add a share image; check that no `.env` files or API keys are in the repository; deploy and test on a real phone.
