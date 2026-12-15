# BenZenE

Shakti Singh’s single-page portfolio uses Next.js App Router, TypeScript, Tailwind CSS and GSAP. The current Digital Manga × ASCII direction pairs a manga hero with editorial typography and compact skills rows.

See [the project brief](PROJECT_BRIEF.md) for design decisions and [the handoff](HANDOFF.md) for implementation details, constraints and browser checks.

Run `pnpm dev` and open [localhost:3000](http://localhost:3000). The app loads Fraunces, Hanken Grotesk and DM Mono through Next.js Google Fonts integration.

## Production checks

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm start
```
