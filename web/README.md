# The Reset: redesigned site (Next.js)

The new pillar-led site (GROW, DISCOVER, CONNECT, MOVE), built beside the existing
Vite app in the repo root.

- Stack: Next.js App Router, Tailwind 4, Motion, GSAP ScrollTrigger + Lenis.
- Data: same Firebase project as the existing site (`src/lib/firebase-config.json`,
  a copy of the repo-root config so this folder builds on its own).
- Content: `src/lib/content.ts`, kept in line with the Knowledge Base.
- Registration (`/join`) and the M-Pesa upgrade (`/membership#pay`) call the existing
  `/api/register` and `/api/membership/initiate` functions, so admin approvals and
  welcome emails work exactly as before.

## How the old and new sites fit together

Anything this app does not serve itself (`/api/*`, `/admin`, `/insights`,
`/conversations`, `/faq`, `/community`, `/programmes` …) is passed through to the
existing site via a fallback rewrite in `next.config.ts`. The existing Vercel project
("startwiser") keeps running as that back end.

Set this environment variable on the new Vercel project (it is read at build time):

    LEGACY_ORIGIN = https://<the startwiser project's vercel.app domain>

Without it, those pages return 404.

## Run locally

```bash
cd web
npm install
LEGACY_ORIGIN=http://127.0.0.1:3000 npm run build && npx next start -p 3001
# and the old site in the repo root: PORT=3000 npm run dev
```

## Go live

1. New Vercel project from this repo, Root Directory `web`, env `LEGACY_ORIGIN` set.
2. Check its preview: home, /join, /membership, /admin, /insights.
3. Move `thereset.co.ke` (and `www`) from "startwiser" to the new project in
   Vercel → Settings → Domains. "startwiser" keeps its vercel.app domain.
4. To roll back, move the domain back.
