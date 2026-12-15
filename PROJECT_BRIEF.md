# BenZenE: Project Brief

## 1. What this is
BenZenE is my personal developer portfolio and creative playground. I'm a second-year CS student who builds things, works with Linux and C/C++, and explores networking and security.
It must feel personal and designed, never like a template or an AI-generated portfolio.

## 2. Direction

Digital Manga × ASCII. Keep one portfolio with two palettes, the same content and identical type in both. Use the manga illustration, asymmetrical text, aligned rules and compact monospace details to establish the direction. Leave custom ASCII animation, voxel environments, particle redesign, final artwork and final type selection for separate passes.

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
- The original `public/art/shakti-hero.png` and identical temporary `public/art/dark/luffy.png` remain intact. A transparent test changed illustration details, so both themes use the originals without gradient masks.
- About pairs a larger quote and accent phrase with narrower body copy. Projects pairs a large Eidolon CLI screenshot with the index, title, GitHub link and original description. Both stack on phones.
- Skills lists Git, JavaScript, Python, Rust (learning), C, C++, Linux, HTML, CSS and Networking in compact rows.
- Contact is a heading followed by an empty footer with a rule. No contact destinations, forms or clipboard handlers exist in this version.

## 5. Theme behaviour

First visits use light mode. The root layout restores a saved dark preference before paint. The theme control updates `benzene-theme` in local storage on theme commit, including the crossfade fallback. If storage is blocked the control still works for the current page.

## 6. Motion

- Theme transitions use a temporary fixed WebGL2 canvas and one full-screen triangle with a domain-warped noise field, radial fibers, four merging droplets, and a pooled edge rim. `INK_CONFIG` in `app/page.tsx` contains INK_DURATION (5s), HERO_MORPH_DURATION (0.8s), FRONT_WOBBLE (0.9), FINGER_STRENGTH (0.18), EDGE_SOFT (0.01), DROPLET_COUNT (4), RESOLUTION_SCALE (0.6), and the conservative FRONT_RANGE. Theme fonts and hero art are decoded before the linear ink animation starts. At full coverage, the existing dark hero image is temporarily moved above the ink and moves directly from a centered portrait frame into `#hero-art-slot` while the ink fades. It is then restored to its original DOM position and styles. Scroll and site click effects unlock after both animations complete. WebGL failure or context loss falls back to a 300ms crossfade; reduced motion uses a 200ms crossfade.
- The hand/fist cutscene, its timeline, Skip and Escape controls, `PLAY_EVERY_TIME`, preload logic, CSS, and hand/fist assets have been removed. There were no cutscene video files, `<video>` element, or dedicated `public/video` folder in the project.
- The referenced `ink-bleed-theme-changer` repository has an MIT `LICENSE`; its code was not copied.
- The click effect is unmounted. Preserve its source, palette settings, spawning, physics and pile for later work. When mounted, `components/PetalClicks.tsx` reads its theme palette and sprite shading from CSS variables. In light mode it cycles flower petals with a 30-second palette clock and draws a pile at the page bottom. In dark mode it emits the four configured ember colors, rises against gravity, fades over 2.5 seconds, and does not land or draw a pile. The effect adapts quality based on frame timing and viewport width. The air canvas uses device-pixel ratio 1 above 1600px wide. `SHOW_PETAL_COUNTER` is currently `false`.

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

- Review the current design before choosing final fonts or hero artwork. Keep the petal system and its counter off.
- Confirm contact destinations before wiring actions.
- Historical end-of-project reminders include revisiting the portfolio year labels and particle counter after the new direction is approved.
- Before publishing: compress images (the hero image is about 2.4 MiB); verify/finalize the existing page title, description, and `app/favicon.ico`, and add a share image; check that no `.env` files or API keys are in the repository; deploy and test on a real phone.
