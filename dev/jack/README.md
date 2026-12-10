# Jack — 3D Creator experiment

Independent React / TypeScript / Tailwind / Framer Motion page on branch
`dev/jack-portfolio`, based on the supplied design prompt. The existing homepage
is not replaced. All code and assets for this experiment live in this directory.

Requires Node.js 22.12+ (or 20.19+).

```sh
cd dev/jack
npm ci
npm run dev
```

Open http://127.0.0.1:5173/dev/jack/.

```sh
npm run build
npm run preview
```

The production bundle is generated in `dist/` with the base path `/dev/jack/`.
To serve it with a static host, publish the contents of `dist/` at `/dev/jack/`.
The repository's existing Pages deployment only runs on `main`; pushing this
development branch does not publish or replace the live site. The experiment
also sets `noindex, nofollow`.

## Online preview

The separate trial page is published at
https://sebastian-marzola.it/preview/jack/.

The React source remains on `dev/jack-portfolio`. Only its static build is
published under `preview/jack/` on `main`, alongside the existing homepage.
To prepare an updated public preview, run `npm run build -- --base=/preview/jack/`
and copy the resulting `dist/` contents to that directory in a checkout of `main`.
Do not replace the repository's root `index.html`.

## Content and interactions

- The five sections follow the prompt: hero, two scroll-driven image rows,
  about with character reveal, services, and three stacking project cards.
- Navigation's **Price** item leads to Services; no prices were supplied.
- Contact buttons open an accessible native dialog using the contact email
  already present in the repository: `info@sebastian-marzola.it`.
- No live project URLs were supplied. **Live Project** opens the corresponding
  local visual preview rather than inventing an external destination.
- `prefers-reduced-motion` disables magnetic movement, scroll-driven transforms,
  stacking, and character opacity animation. Keyboard focus, Escape dismissal,
  dialog focus restoration, and mobile layouts are supported.

## Assets

The portrait, four decorative objects, and nine project images from the prompt
are stored locally in `public/images/`. Kanit is loaded from Google Fonts.

All 21 exact `motionsites.ai` GIF URLs returned HTTP 404 when checked on
2026-12-10. The two marquee rows therefore use the supplied project artwork as
static tiles, while retaining the requested opposing scroll motion, tile sizes,
and tripled rows. Original URLs and download outcomes are recorded in
`scripts/assets.mjs` and `asset-report.json`. Re-run `node scripts/assets.mjs`
to retry the original sources.

## Verification

```sh
npm run build
npx playwright install chromium
npm test
```

Playwright checks desktop and mobile layouts, assets, navigation, contact dialog
focus, all project previews, marquee direction, card stacking, and reduced motion.

## Visual direction

Palette: ink `#0C0C0C`, silver `#D7E2EA`, white `#FFFFFF`, heading gradient
`#646973` → `#BBCCD7`, and the specified purple/magenta/orange contact pill.
Kanit carries all typography. The oversized heading and central 3D portrait
anchor the full-height hero, followed by two horizontal work strips, a centered
about section framed by 3D objects, white numbered service rows, and dark project
cards. The supplied brief is the visual source of truth.
