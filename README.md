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
