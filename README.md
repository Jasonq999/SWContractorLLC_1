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

Edit `src/data/projects.ts` to add projects. Set a project’s optional `serviceId` to an ID from `src/data/services.ts` to include it in that service filter. Projects without a service ID appear under All services. Coordinates use longitude followed by latitude. The demo pin uses a city-level location. Use an approximate location for residential jobs and publish only approved details and photos.

To add a comparison, place the two images in `src/assets/projects/`, import them in `src/data/projects.ts`, and add a `comparison` entry with `before` and `after` image URLs and alt text. Use photos taken from the same angle with matching crops. The demo uses roof illustrations. The first project with a comparison appears above the map by default. Selecting a project with its own comparison updates that section.

For additional job photos, add a separate `photos` array to the project with imported `src`, descriptive `alt`, and optional `caption` values. These photos appear below the map when the project is selected.

## Roadmap

- Replace the demo marker and illustrations with approved project details and photos.
- Enable online estimate delivery and show submission results.
- Add English and Spanish language options.
- Build a Spanish-friendly dashboard for managing projects and photos.

Before launch, replace the watermarked hero image and service placeholders with approved photos.
