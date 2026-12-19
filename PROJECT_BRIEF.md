# BenZenE: Project Brief

## 1. What this is
BenZenE is my personal developer portfolio and creative playground. I'm a second-year CS student who builds things, works with Linux and C/C++, and explores networking and security.
It must feel personal and designed, never like a template or an AI-generated portfolio.

## 2. Active direction

Fine pixel manga. Keep one reversible world, a warm afternoon outside and a quiet indigo room after dark. Thin ink, patterned shadows and a few folded cranes connect the sill, terrace and desk. Preserve the Shakti lettering, About copy, Eidolon and verified GitHub contact. Skills belong on the physical paper. Use the student's handwritten labels and original technology sketches, with Rust under Learning. Keep navigation and legibility independent of rendering.

The following original directions are historical context for the comparison routes. Inventory, voxel, flower and collection requirements have been retired from the active journey.

## Original direction

Digital Manga × ASCII × voxel environments. Keep one portfolio with two palettes, the same content and identical type in both. Use the manga illustration, asymmetrical text, aligned rules and compact monospace details to establish the direction. A small patch of halftone sits behind the hero, and two corner rules frame the project screenshot.

## 3. Colour and typography

| Role | Graphite / Ivory | Ink / Cobalt |
| --- | --- | --- |
| Background | `#E7E5DF` | `#000000` |
| Text | `#171717` | `#E5E7ED` |
| Secondary text | `#303030` | Inherits primary |
| Surface | 6% text mixed into background | `#181818` |
| Accent | `#D65B3D` | `#5279D5` |

`app/globals.css` defines the palette, mixed muted text, borders, small accent text and control fills. Keep the two shader background variables as six-digit hex colours. Use heavy Hanken Grotesk for display type, regular Hanken Grotesk for prose and DM Mono for project numbering and skills. Keep the name in mixed case.

## 4. Page composition

- Keep the split hero, “Shakti.” and “Somewhere between building and breaking things.” The title docks on scroll and returns on reverse scroll. The circular theme control stays in the upper right.
- Both hero layers use a lossless WebP copy of the approved transparent `public/art/shakti-cutout.png`. The illustration differs in fine details from the untouched backups `public/art/shakti-hero.png` and `public/art/dark/luffy.png`.
- About pairs a larger quote and accent phrase with narrower body copy. Projects pairs a large Eidolon CLI screenshot with the index, title, GitHub link and original description. Both stack on phones.
- Skills lists Git, JavaScript, Python, Rust (learning), C, C++, Linux, HTML, CSS and Networking in the supplied pixel inventory. Rust occupies the crafting grid.
- Contact closes with GitHub, the voxel garden and an optional footer flower collection.

## 5. Theme behaviour

First visits use light mode. The root layout restores a saved dark preference before paint. The theme control updates `benzene-theme` in local storage on theme commit, including the crossfade fallback. If storage is blocked the control still works for the current page.

## 6. Motion

Scroll drives the sampled manga portrait through ASCII fragments into the island alongside About. The island turns as Projects enters. Sections reveal in both directions. The inventory character tracks the mouse. Reduced motion keeps the art, island and character static and disables click particles.

WebGL2 ink spreads in both directions. Theme changes retain native scrolling. Crossfade handles missing WebGL and reduced motion. Clicked flowers fall to the document bottom. The optional collection stores unique IDs locally. The first Wither Rose triggers a brief notification.

## 7. Removed or abandoned

Do not bring these back: CHAOS mode and its toggle, the top navigation bar, the draggable floating project window, FolderFloat, Sakura.js, matter-js, the Eidolon orb and petal flower, tech tags, the “View Repository” link, and arrow icons in the Eidolon row.

## 8. Owner preferences

- Do only what is asked; add nothing of your own. Avoid additions that feel AI-generated.
- Make small changes, one at a time.
- Verify at 1440×900, 1920×1200, 1280×800, 390×844 and 360×800.
- Do not run git commands; the owner handles git.
- Ask before installing or uninstalling dependencies.
- Be efficient because usage is limited.
- Find root causes instead of patching symptoms.
- Keep prompts and explanations concise; the owner reported system lag during a long prompt.

## 9. Before publication

Supply the public origin, confirm GitHub and add any missing contact links. Clear redistribution rights for supplied assets. Review the production build on real hardware. See HANDOFF.md.

## Current direction · One world, two perspectives

This direction supersedes the earlier split page and island choreography. A shared Three.js attic connects the window, terrace, notebook, workstation and garden. Day explores outside. Night reveals the room first. Reading order is Hero, About, Skills, Projects and Contact. Add Experience only after verifying the source material. Keep the illustrated skyline, hand-lettered wordmark, accessible HTML and original inventory. Review the development comparison before replacing assets.
