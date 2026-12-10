# Sebastian Marzola — Portfolio experiment

Independent React / TypeScript / Tailwind / Framer Motion page on branch
`dev/jack-portfolio`, based on the supplied design prompt and adapted to Sebastian's current portfolio. The existing homepage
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

- The trial includes a hero with Sebastian's real portrait, scroll-driven project
  image rows, about, four services, the five-step horizontal process with
  scroll-linked progress nodes, ten stacking project cards, and a tools marquee.
- The hero displays “Sebastian Marzola” behind a portrait whose hair reaches roughly halfway up the surname, with
  “Sviluppatore Web & AI Specialist” at bottom left and a blue contact button at bottom right.
  The phone icon grows around its fixed center on hover; the portrait fades gently at its base.
- Typography uses only Kanit, with different sizes and weights for the name,
  surname, role, body text, and display headings.
- The about copy is a first-person draft, improvised at Sebastian's request
  for later revision. It does not invent dates, qualifications, or past employers.
- Italian copy, service features, mockups, logos, project descriptions,
  case studies, and project URLs come from the existing root portfolio.
- Contact buttons open an accessible native dialog using the contact email
  already present in the repository: `info@sebastian-marzola.it`.
- **Scopri il progetto** navigates to a dedicated page at
  `progetti/<slug>/`; projects never open in a modal. Eight projects
  have a **Visita il sito** link; internal management systems do not expose one.
- The portrait is a transparent cutout above the heading and never follows the mouse.
- `prefers-reduced-motion` disables scroll-driven transforms,
  stacking, and character opacity animation. Keyboard focus, Escape dismissal,
  dialog focus restoration, and mobile layouts are supported.

## Assets

The current portfolio assets and tool logos are copied into
`public/images/portfolio/`. Kanit is loaded from Google Fonts.
Decorative objects use a blue color treatment.
Tool logos retain their original artwork on CSS 3D supports, rather than
being presented as externally sourced three-dimensional logo models.
Logo and card occupy the same plane, keeping their centers aligned during hover.

## Project page template

`ProjectPage.tsx` provides the shared project hero, original full case study,
project artwork, contact area, and next-project navigation. `DeviceShowcase.tsx`
adds computer and phone models built with CSS geometry, staggered entrance
reveals, and scroll-driven perspective transforms. The eight public websites
use actual desktop/mobile viewport captures in `public/images/screens/`;
the two internal management systems use the available project artwork and
do not invent mobile screenshots. Replace the paths in `src/screens.json`
to supply updated screen textures.

The Vite `static-project-pages` plugin generates ten physical HTML entries
so direct links and browser reloads work on GitHub Pages without SPA rewrites.
All URLs remain under the preview base; no root-site routing changes are needed.

Both marquee rows show the eight homepage screenshots supplied by Sebastian. The initial template
assets and their download report are retained as source material, but the page
does not display Jack's portrait or the fictional projects.

Run `npm run sync:portfolio` to re-import the static service/project data from
the checkout's root `index.html`. The importer copies images and produces
`src/portfolio.json`; only plain text and an allowlist of editorial emphasis
tags are retained. It does not import analytics or contact-form scripts.

## Verification

```sh
npm run build
npx playwright install chromium
npm test
```

Playwright checks desktop and mobile layouts, assets, navigation, contact dialog
focus, all ten directly reloadable project pages, device motion, cutout alpha,
face visibility, stationary portrait, hover exit, logo centering, marquee direction,
card stacking, and reduced motion.

## Visual direction

Palette follows the main portfolio: backgrounds `#07080c` and `#0b0d14`,
text `#e9ecf3`, blue `#4f8bff` / `#6aa3ff`, and the contact gradient
`#3a5cff` → `#1f34c4`. The button reproduces the homepage's letter entrance,
hover letter lift, phone tilt, and rotating border using explicit transform/opacity
animation. Touch and reduced-motion variants are supported. The process track
uses passive scroll events and direct transforms, with a vertical static
layout when reduced motion is requested.

Letter entrance and hover use separate nested elements: leaving hover reverses
the transition without restarting the entrance animation.
