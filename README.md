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
| `/gallery` | Shows published projects, map pins, and available before-and-after photos |
| `/contact` | Provides click-to-call and an estimate form when configured |

## Online estimate requests

1. Create a Formspree form and configure its notification recipient using the business inbox.
2. In the repository root, copy `.env.example` to `.env.local`. Set `VITE_FORMSPREE_FORM_ID` to the ID after `/f/` in the Formspree endpoint.
3. Restart Vite, visit `/contact`, and send a test request with your own details. Check the submission in Formspree and confirm the notification reaches the inbox.
4. Set the same variable in the production build environment and rebuild when deploying.

The form ID is public in the browser bundle. Formspree receives the submitted contact details and message. With an empty form ID the site offers click-to-call.

## Working on the site

Routes live in `src/App.tsx`. Page components are in `src/pages/`, shared UI in `src/components/`, and styles in `src/styles/`. Edit `src/data/services.ts` to update the service list across the homepage, service cards, and contact form. Keep service IDs stable so existing links still work.

When hosting the production build, configure the server to serve `index.html` for client-side routes such as `/contact` on refresh.

## Gallery projects

Edit `src/data/projects.ts` to add projects. Set a project’s optional `serviceId` to an ID from `src/data/services.ts` to include it in that service filter. Projects without a service ID appear under All services. Coordinates use longitude followed by latitude. The demo pin uses a city-level location. Use an approximate location for residential jobs and publish only approved details and photos.

To add a comparison, place the two images in `src/assets/projects/`, import them in `src/data/projects.ts`, and add a `comparison` entry with `before` and `after` image URLs and alt text. Use photos taken from the same angle with matching crops. The demo uses roof illustrations. The newest published job with both a Before and an After photo appears above the map. Map pins and service filters only change the results and details below.

For additional job photos, add a separate `photos` array to the project with imported `src`, descriptive `alt`, and optional `caption` values. These photos appear below the map when the project is selected.

## Languages

Use the language selector in the main navigation to switch between English and Spanish. The browser remembers the selection. When adding site copy or a project description, add its Spanish translation in `src/i18n/es.ts`. English is shown when a translation is missing. Basemap labels are supplied by OpenFreeMap.

## Project dashboard

Open `/admin` to create, edit, and download project drafts. Choose Español in the main navigation for Spanish. Use a city or general area for the job location.

With Supabase configured, approved accounts can sign in and save private drafts across devices. The local draft editor remains available in development without Supabase. The public Gallery reads published projects from Supabase.

## Roadmap

- Replace the demo marker and illustrations with approved project details and photos.
- Configure the live estimate notification inbox and verify delivery before launch.
- Publish approved projects after the Christmas reveal.

Before launch, replace the watermarked hero image and service placeholders with approved photos.

### Enable sign-in and shared drafts

1. Create a Supabase project. Run `supabase/migrations/202612210001_project_drafts.sql` once in its SQL Editor.
2. Under Authentication, disable public signup and create your dad’s email/password user as a confirmed user. Copy the user’s UUID.
3. In the SQL Editor, run `insert into public.project_admins (user_id) values ('YOUR-USER-UUID');` with that UUID. Each approved user sees only their own drafts.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`. Use the browser publishable key from the project settings. Keep server-side keys out of Vite variables.
5. Restart Vite and open `/admin`. Sign in from two browsers and verify a draft saved in one loads in the other. Test that a signed-out visitor sees the login and an account without membership is denied.
6. Set the Vite variables in the hosting build settings, rebuild, and use the deployed site’s `/admin` address.

Local browser drafts are kept separate. Download any drafts you want to keep and re-enter them after setting up shared storage. Apply `supabase/migrations/202612210002_project_draft_coordinates.sql` once after the initial migration. Existing drafts can still be opened and saved without a pin. In `/admin`, open **Choose Location on Map** and search for a Pennsylvania place or a Philadelphia neighborhood. Choose a result to move the map, then place an approximate pin and save the draft. Pins stay private until you publish the project.


Search runs in the browser using a bundled list. Selecting a result centers the map without changing the pin. The list uses representative points from the [2025 U.S. Census Bureau Places Gazetteer](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2025.html) and derives approximate neighborhood centers from [Philadelphia Neighborhoods by Robert Cheetham via OpenDataPhilly](https://opendataphilly.org/datasets/philadelphia-neighborhoods/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Search terms stay in the browser. Map tiles still require an internet connection.


### Upload private draft photos

Run `supabase/migrations/202612220003_project_draft_photos.sql` once after the two existing migrations. The migration creates a private Storage bucket. Sign in to `/admin`, save a draft, and open its **Draft Photos** section. Choose General, Before, or After and upload a JPG, PNG, or WebP image up to 8 MB. Convert HEIC photos before uploading.

Each draft can have one Before photo and one After photo. Remove an existing comparison photo to replace it. Use **Refresh Photos** to renew previews. Original photo files stay private and are not included in downloaded draft JSON.


### Preview and publish a Gallery project

1. Run `supabase/migrations/202612230004_publish_gallery_projects.sql` once after the earlier migrations.
2. Save a draft with an approximate pin and upload any photos you want to share. Open **Preview for Gallery**. Review the saved description, coordinates, and photos, then approve and publish.
3. Open `/gallery` in a signed-out window and verify the published pin. Upload both Before and After photos to the same draft, then publish or publish an update to enable the featured slider. The Gallery stays empty until a project is published.
4. Use **Publish Update** to replace the public snapshot after editing, or **Unpublish** to take it down while keeping the draft.

Publishing makes resized JPEG copies without the original photo metadata. Public previews use signed URLs that last ten minutes. Previously issued links can remain usable until expiration after unpublishing. Published text and photos can be copied by visitors. Unused publication copies stay private in Storage and can be cleaned up separately.
