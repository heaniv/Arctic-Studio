# Arctic Studio

Bilingual portfolio built with Next.js App Router, TypeScript, Tailwind CSS and local AVIF and WebP artwork. The two home pages and 18 project pages are generated at build time. English starts at `/` and Ukrainian at `/ua`.

## Local setup

Install Node.js LTS and npm. From the repository root run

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
npm audit
```

Install Chromium once per Playwright version. The suite starts and stops a production server on port 3117. It checks both locales, nine viewport widths, selected WCAG rules with axe, touch navigation, keyboard focus at section anchors, responsive artwork, clipboard, project interactions, security headers and content without JavaScript. Automated scans cannot fully verify accessibility. Check contrast over photos, keyboard focus and screen reader behavior when updating content.

To preview the production build manually, stop the development server and run `npm start`.

## Deploy to Vercel

Use the [existing Arctic Studio project](https://vercel.com/hemakes1/arctic-studio) connected to `heaniv/Arctic-Studio`. Use the repository root, the Next.js preset, `npm ci`, `npm run build` and the default Next.js output (`.next`). Leave the output directory override empty. No custom environment variables, API keys or database are required. Vercel Web Analytics runs on Vercel builds using the platform's built-in environment variable.

Review a branch preview before merging. Check direct loads and refreshes on `/ua`, `/work/yachtjet` and `/ua/work/simply-chocolate`. Verify the contact links, analytics requests, external sites, HTTPS and response headers. Pushing to `main` triggers a production deployment. The canonical origin in `app/seo.ts` is [www.arcticstudio.space](https://www.arcticstudio.space/). Check the domain and redirects before changing that value. The sitemap and language alternates use the same origin.

`next.config.ts` sets production headers. The policy allows inline Next.js bootstrap scripts for static rendering and blocks inline event handlers, framing and third-party scripts. Retest the policy if adding integrations. Never store private keys in client code.

## Updating the site

- Edit the email address, navigation, live URLs and bilingual project descriptions in `app/data.ts`. Edit the introduction, services and process in `app/Home.tsx`.
- Published projects link to [Family Pizza Sushi](https://family-pizza-sushi.vercel.app/), [Simply Chocolate](https://simplychocolate.vercel.app/) and [YachtJet](https://yachtjetportfolio.vercel.app/). Their previews use existing desktop and mobile screenshots. Family Pizza Sushi retains the restaurant's original Ukrainian copy.
- Simply Chocolate has its [own Vercel project](https://vercel.com/hemakes1/simplychocolate) linked to `heaniv/simplychocolate`. Its static `index.html`, CSS and images are served from the repository root with the Other preset and no build command. Redeploy that project from its verified main branch. [GitHub Pages](https://heaniv.github.io/simplychocolate/) remains a fallback.
- The six concept designs in `app/Showcase.tsx` use local component state. They never send orders, payments, bookings or other data. Keep the concept labels.
- `public/mark.svg` is the studio logo. The hero uses four WebP frames rendered locally from the Three.js scene. The original Lofoten photos in `public/fjord*` are retained as source assets. [Artem Shuba, Lofoten, Norway](https://unsplash.com/photos/Z0YaTkx9pFk) published them under the [Unsplash License](https://unsplash.com/license). The footer uses the original `public/cave.webp` as both a texture and a still image.
- Manrope and Inter are served locally via Fontsource. See [DESIGN.md](DESIGN.md) for the design system and [PRODUCT.md](PRODUCT.md) for the audience and editorial scope.
- Site tokens, hero layout and transitions live in `app/globals.css`. Navigation styles live in `app/navigation.css`. Keep its 851px desktop breakpoint in sync with `app/Controls.tsx`, where IntersectionObserver starts one-time preview transitions. Pointer effects use animation frames on fine pointers only. Reduced motion disables these effects, animations and smooth scrolling. Keep core content visible with scripts disabled.
- The hero text enters in sequence. CSS view timelines move the fjord and the contour lines in `public/contours.svg` at different speeds, shift each phone preview over the desktop screenshot, move the process heading behind the ice on exit and pan the cave behind the contact links. Unsupported browsers and reduced-motion mode keep the layers static. Keep the static grain tile behind the text. On wider screens the process title and glacier stay together while the steps scroll.
- `app/Weather.tsx` adds drifting snow and a scroll-linked snowflake to both languages and all project pages. GSAP morphs the visible SVG paths in `app/Contours.tsx`. The pause button in the header turns these effects off for the current page. Reduced motion, forced colors and data saver skip the animation module. The mountain dividers in `public/summits.svg` are static.
- `app/ArcticCanvas.tsx` loads Three.js on demand for the visible hero and activates the process and footer models within 180px of the viewport. The canvases render on scroll, resize or pointer movement and rest when idle. Without WebGL 2 or JavaScript, or with reduced motion or browser data saver enabled, all three scenes retain their still images.
- `app/fjord.ts` creates a perspective view of the mountains, aurora, ice arch and sea. The two studio-generated maps `public/ridge-height.png` (385 × 145 elevation samples) and `public/ridge.webp` (albedo and baked light) share a near-to-far grid with horizontal coordinates proportional to depth. Keep them aligned. The water samples a lower-resolution mirrored camera view with ripple distortion. A top-down mask drawn once from the floe outlines softens the reflections at their edges. The view adapts to portrait screens and never consumes clicks.
- `app/iceArch.ts` builds the hero arch and its striated ice surface. `app/driftIce.ts` builds snow-covered floes with chipped rims and batches them into one mesh. Both materials sample the same local `public/firn.webp` relief map (768 × 768, procedural noise and fracture lines, linear data). The stills match the camera presets in `framing`. Regenerate them after changing the scene by calling `makeFjord` on a WebGL 2 canvas, then `resize(width, height)` and `draw(0, 0, 0)`. Export that frame at WebP quality 89 for `public/arch-phone.webp` (1056 × 1600), `arch-tablet.webp` (1320 × 1200), `arch-laptop.webp` (1550 × 1000) and `arch-wide.webp` (2200 × 1000). Keep the aspect ratios in `Home.tsx` and `framing` aligned.
- `app/cavern.ts` curves three overlapping shelves around a melt channel. Keep the lazy-loaded cave image immediately before its canvas in `Contact`. The renderer reads the decoded image and maps the cracks onto the ice. The camera moves with scroll and pointer input.
- `app/sunlight.ts` renders depth from the light source once for each static mesh in the hero and footer. The shaders use that depth for shadows and light transmission through the ice.
- `app/iceModel.ts` supplies lighting for all three models and builds the separate process glacier. The mesh on each piece is welded and smoothed once before rendering. Keep antialiasing enabled for the WebGL contexts and stills. Four matching meshes share one material. Native scroll separates the pieces, and a mouse can tilt the model. To regenerate the static `public/glacier.webp`, render `makeGlacier` on a transparent antialiased 1240 × 832 canvas at `draw(0.5, 0, 0)` and export the frame to WebP.
- `public/glacier-sky.hdr` is a local 256 × 128 Radiance conversion of Blender 4.3's `sunrise.exr` studio light by Greg Zaal ([Poly Haven](https://polyhaven.com/), CC0). The ice shader samples it for reflections. No third-party asset requests are required.
- Next-project links show the next desktop screenshot or a noninteractive concept preview on hover and keyboard focus with a fine pointer. The name and link work independently on touchscreens. Keep the preview inert so its contents do not enter the link name or keyboard order.
- Keep published project links focusable. Published cards use the short bilingual `brief`, with the full description on the project page. The preview and summary open details, while the separate button opens the live site. Each concept card links directly to its demo. Section anchors move focus without outlining whole regions.
- Contact opens the visitor's email client or copies the address. The Clipboard API needs HTTPS or localhost.
