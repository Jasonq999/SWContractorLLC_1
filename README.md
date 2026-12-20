# SW Contractor LLC

A responsive roofing website for a family-owned contractor serving Philadelphia and Central Pennsylvania. Visitors can explore roofing and gutter services, learn about the company, and call to request an estimate.

Built with React, TypeScript, React Router, Vite, and CSS. The [original Figma design exports](docs/designs/) cover all five pages.

## Run locally

Install Node.js 22.12+ or a newer LTS release with npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173. The current frontend runs without API keys.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint |
| `npm run build` | Check TypeScript and build the production site in `dist/` |
| `npm run preview` | Preview the production build locally |

## Pages

| Route | Current behavior |
| --- | --- |
| `/` | Introduces the company and links to individual services |
| `/about` | Presents the company history, mission, and values |
| `/services` | Lists five roofing and gutter services and the regions served |
| `/gallery` | Reserves space for before-and-after photos and a project map |
| `/contact` | Provides click-to-call and a form with browser validation |

**Estimate requests currently go through the phone number.** The form checks input locally and displays a delivery notice. It does not transmit or store requests.

## Working on the site

Routes live in `src/App.tsx`. Page components are in `src/pages/`, shared UI in `src/components/`, and styles in `src/styles/`. Edit `src/data/services.ts` to update the service list across the homepage, service cards, and contact form. Keep service IDs stable so existing links still work.

When hosting the production build, configure the server to serve `index.html` for client-side routes such as `/contact` on refresh.

## Gallery projects

Edit `src/data/projects.ts` to add projects. Coordinates use longitude followed by latitude. The demo pin uses a city-level location. Use an approximate location for residential jobs and publish only approved details and photos.

## Roadmap

- Replace the demo marker with approved project information and add before-and-after photos.
- Enable online estimate delivery and show submission results.
- Add English and Spanish language options.
- Build a Spanish-friendly dashboard for managing projects and photos.

Before launch, replace the watermarked hero image and service placeholders with approved photos.
