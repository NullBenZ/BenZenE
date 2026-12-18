# BenZenE

Shakti Singh’s developer portfolio uses Next.js App Router, TypeScript, Tailwind CSS, GSAP and Canvas 2D.

Run `pnpm dev` and open [localhost:3000](http://localhost:3000). Use the pnpm version in package.json. The build fetches Hanken Grotesk and DM Mono through Next.js Google Fonts integration.

## Production checks

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm start
```

Set `SITE_URL` to the public HTTPS origin before building for deployment. Without it the sitemap has no entries, robots omits its location and Next.js can resolve social images against localhost. No secrets or backend are required.

See [the project brief](PROJECT_BRIEF.md), [handoff](HANDOFF.md) and [sprite provenance](public/flowers/SOURCES.md). Resolve asset permissions before publishing.

## One world, two perspectives

Run `pnpm dev --hostname 127.0.0.1 --port 3035`. Open `/` for the portfolio, `/dev/world` for camera controls and `/dev/previous` for the previous version. The development routes return 404 in production. Native scrolling controls a Three.js perspective camera. Direct links use #hero, #about, #skills, #projects and #contact. Keyboard users can tab into the section links. Reduced motion and unavailable WebGL select static art with ordinary document flow.

Edit the scene under `components/world/`. Start with `path.ts` for positions, targets, FOV, timing, reading holds, device pixel ratio, bubbles, joint motion and letter timing. See HANDOFF.md for asset replacement and verification notes.
