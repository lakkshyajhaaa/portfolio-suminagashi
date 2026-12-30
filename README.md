# Lakkshya Jha, portfolio

Interactive portfolio on a live Suminagashi (Japanese ink marbling) shader, built with Next.js 16, React Three Fiber, Tailwind CSS 4 and Framer Motion.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Add or edit a project

Each file in `src/projects` is one project. The filename is its address: `tunnet.mdx` is served at `/work/tunnet`.

```yaml
---
id: "05"            # sort order; the number shown on the site is worked out from it
name: "TUNNET"      # keep it short, titles never wrap
type: "WEB APPLICATION"
status: "ONLINE"
role: "Full-Stack & ML Engineer"
techStack: ["React", "FastAPI"]
---
```

The first paragraph becomes the summary on the homepage and in link previews. Put a 16:9 image at `public/projects/<filename>.jpg`, or set `image` in the frontmatter. Files starting with `_` are drafts.

## Where things are

| What | Where |
| --- | --- |
| Experience, skills, leadership | `src/components/dom/AboutSection.tsx` |
| Email, GitHub, LinkedIn, job title | `src/lib/site.ts` |
| Ink colours for each section | `routeConfigs` in `src/components/canvas/Suminagashi.tsx` |
| Shared styles (`dimmed`, `label`, `action`) | `src/app/globals.css` |

## Deploy

On Vercel, link previews and the sitemap use the project's production address. Set `NEXT_PUBLIC_SITE_URL` if you use a custom domain.

For Cloudflare, build a static copy into `out/` and upload it (settings are in `wrangler.jsonc`):

```bash
STATIC_EXPORT=1 NEXT_PUBLIC_SITE_URL=https://your-address npx next build
npx wrangler deploy
```
