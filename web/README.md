# The Reset: redesigned site (Next.js)

The new pillar-led site (GROW, DISCOVER, CONNECT, MOVE), built beside the existing
Vite app in the repo root. The live site is unchanged until this app replaces it.

- Plan: see the "Site plan & design direction" doc in the project.
- Stack: Next.js App Router, Tailwind 4, Motion, GSAP ScrollTrigger + Lenis.
- Data: keeps the existing Firebase project (`../firebase-applet-config.json`), so
  MyReset accounts and data carry over.
- Content: `src/lib/content.ts`, kept in line with the Knowledge Base (no unverified
  MyReset features, no institutional prices, no unconfirmed Foundation entities).

## Run locally

```bash
cd web
npm install
npm run dev
```

## Preview on Vercel

Create a second Vercel project from this repo with **Root Directory = `web`**.
Every push to a branch then gets its own preview link.
