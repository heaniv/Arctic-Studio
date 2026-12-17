# Arctic Studio

Bilingual portfolio built with Next.js App Router, TypeScript, Tailwind CSS and Motion. The home and project pages are generated at build time. English starts at `/` and Ukrainian at `/ua`.

## Local setup

Install a current Node.js LTS release with npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [the local site](http://localhost:3000). Stop the server with Ctrl+C.

## Verify a release

```sh
npm run typecheck
npm run build
npx playwright install chromium --only-shell
npm test
```

The browser installation is only needed for tests. The suite starts and stops its own production server on port 3117. It checks both locales, viewport overflow, selected WCAG rules with axe, navigation and the concept interactions. Automated scans cannot fully verify accessibility. Check contrast over photos, keyboard focus and screen reader behavior when updating content.

To preview the production build manually, stop the development server and run `npm start`.

## Deploy to Vercel

The [Vercel project](https://vercel.com/hemakes1/arctic-studio) is connected to heaniv/Arctic-Studio. Pushing to `main` triggers a production deployment to [arctic-studio.vercel.app](https://arctic-studio.vercel.app). No environment variables or database are required.

## Updating the site

- Update the email address, navigation and bilingual project descriptions in `app/data.ts`. Edit the introduction, services and process in `app/Home.tsx`.
- The six concept designs in `app/Showcase.tsx` use local component state. They never send orders, payments, bookings or other data. Keep the concept labels when updating sample projects.
- Simply Chocolate and YachtJet use captured desktop and mobile layouts from their public websites. Each published project has its own link and technology list in `app/data.ts`.
- The Family Pizza Sushi images are desktop and mobile screenshots captured from the local restaurant site. They retain its original Ukrainian copy. The portfolio does not depend on that repository or its configuration.
- `public/mark.svg` is the studio logo. The iceberg, footer artwork and concept photographs are generated images stored as local WebP files. Manrope and Inter are served locally via Fontsource.
- Contact opens the visitor's email client or copies the address. The Clipboard API needs HTTPS or localhost.
