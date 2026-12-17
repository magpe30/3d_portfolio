# Magda Pelka — Creative Engineer

An editorial portfolio built with React, Vite, Framer Motion, Lenis, and Three.js.

## Local preview

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).
Nothing deploys automatically, and no hosting account is required.

```bash
npm run lint
npm run build
npm run test
```

## Content

- The hero features glass `<` and `/>` symbols that drop and shatter as you scroll,
  then reassemble when you scroll back.
- Selected work presents RIDE SD and Fluent with real product screenshots and
  visible design decisions.
- `/work/ride-sd` and `/work/fluent` contain dedicated case studies, current scope,
  and implementation details. They use normal links and browser history.
- The About section presents Engineering, Design, and AI as wide numbered panels.
  Copy sits on the left and interactive ASCII artwork on the right. The panels
  share a pinned frame, appearing one at a time on scroll before the page continues.
  Reduced motion and viewports too short for a full card use a normal flowing layout.
- Professional experience and contact explain the work and roles sought.

Both case studies link to their GitHub repositories. Fluent is labeled as a prototype and its
feedback screenshot as a scripted demo. A public résumé file and live product URLs
were not supplied; the site links to the existing LinkedIn profile and email.

## Motion and rendering

The homepage opens with a 0–100% introduction. Progress is based on completed
startup milestones (font loading, the Three.js import, and the first painted hero
frame), rather than downloaded byte counts. The page stays inert until the loader
finishes, then the hero headline begins its reveal. Direct section links and case
studies bypass the intro. Reduced motion skips WebGL and uses a static transition.
An “Enter portfolio” control and a ten-second timeout allow access with the static
artwork if loading stalls. Project media stays lazy-loaded below the fold.

Three.js is dynamically imported only when motion is enabled. The glass code symbols
use beveled geometry, studio reflections, and a fixed set of triangular fragments
in one canvas confined to the introduction. Falling, scattering, and settling
follow scroll position, so the sequence reverses consistently. Rendering pauses
offscreen and in hidden tabs.
Pixel density is capped at 1.5, and SVG versions remain available during loading,
when WebGL is unavailable, after context loss, and for reduced motion.

During December each year, steady multicolored Christmas lights wrap the glass
code symbols. The cords and bulbs follow the 3D artwork and its fragments;
the SVG fallback includes matching static lights. The visitor's local calendar
controls the decoration, turning it on December 1 and off January 1, including
when a tab stays open across midnight. No redeployment is required. Prerendered
HTML omits seasonal decorations so a December build cannot leave them up all year.

The operating system's reduced-motion preference applies across the page and
updates live, including the hero objects and ASCII illustrations. Native touch scrolling is preserved.
The About section also includes a keyboard-accessible pause/resume control for its
continuously animated illustrations.

Work chapters interpolate their background colors on scroll. About, Experience,
and Contact continue the palette transitions through the bottom of the page.
Both case studies use the same scroll-driven transitions across their introduction,
preview, story, and next-project sections, moving through the project color, soft
blue, paper, and the next project's color.
These transitions follow scroll in both directions and use static destination
colors for reduced motion. Headlines and project
previews reveal as they enter the viewport. Case-study content is readable with
motion disabled; keyboard navigation moves focus to section destinations.

The RIDE SD video loads on demand for reduced-motion visitors, preserves its
screenshot if playback fails, and can always be paused. The supplied recording's
bottom development-toolbar edge is cropped in the preview presentation.

## Source layout

- `src/constants/portfolio.js`: shared project content and media.
- `src/constants/contact.js`: email and social links.
- `src/components/Projects.jsx`: selected-work layout and chapter transitions.
- `src/components/CaseStudy.jsx`: case-study narratives.
- `src/components/editorial/DisciplineStack.jsx`: pinned skills sequence and responsive fallback.
- `src/components/editorial/AsciiSculpture.jsx`: keyboard, camera, and processor glyph rendering.
- `src/components/editorial/HeroObjects.jsx`: progressive WebGL loading and SVG fallback.
- `src/components/editorial/heroObjectScene.js`: Three.js rendering and resource lifecycle.
- `src/components/editorial/heroObjectMeshes.js`: object geometry and surface materials.
- `src/index.css`: shared design tokens, typography, layouts, and breakpoints.
- `tests/portfolio.spec.js`: responsive, navigation, motion, media, and fallback checks.

## Vercel deployment

The root `vercel.json` sets the build command (`npm run build`), output directory
(`dist`), and clean URLs. The build creates static HTML for `/`, `/work/ride-sd`,
and `/work/fluent` using the same React components as the interactive site.
Text, links, images, and native disclosures work without JavaScript; JavaScript
mounts the animated experience when available. This is build-time rendering and
does not require a server at runtime.

The old wildcard rewrite is removed so unknown `/work/*` URLs do not return the
homepage with HTTP 200. A static `404.html` supplies a recovery link.
After deploying, verify that both case studies return HTTP 200 and an unknown
URL returns HTTP 404. Vite preview has its own SPA fallback and does not verify
Vercel's production status codes.

## SEO and visitor analytics setup

Copy `.env.example` to `.env.local` for local configuration. Set these values in
the Vercel project's **Production** environment before rebuilding and deploying:

- `VITE_SITE_URL`: the actual public origin, such as `https://your-domain.com`,
  with no path or query. Do not use a changing preview deployment URL.
- `VITE_ENABLE_ANALYTICS=true`: set this only after enabling **Web Analytics** in
  the Vercel project dashboard. Leave it false for other hosts and local testing.

The build generates unique titles, descriptions, Open Graph and Twitter metadata,
and JSON-LD for every page. When `VITE_SITE_URL` is configured, it also generates
canonical links, absolute sharing-image URLs, `sitemap.xml`, and its reference in
`robots.txt`. Without that setting, it warns and omits those domain-dependent
values instead of publishing a guessed URL. Existing product screenshots provide
the sharing images; a dedicated portrait/portfolio sharing card is a possible
future visual improvement.

After deployment, verify ownership in Google Search Console and submit
`https://your-domain.com/sitemap.xml`. Search indexing and rankings are not
guaranteed by adding metadata.

Vercel Web Analytics reports aggregate visitors, page views, referrers, location,
and device/browser information. It does not reveal visitors' names or email
addresses, and it cannot recover visits from before collection was enabled.
The integration records known public pages only, strips query strings and
fragments from pageview URLs, and drops pageviews when Do Not Track or Global
Privacy Control is enabled. No custom events or session recording are added.
Analytics stays off unless explicitly configured for a production build.

References: [Vercel setup](https://vercel.com/docs/analytics/quickstart),
[data collected](https://vercel.com/docs/analytics/privacy-policy), and
[Google JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

## Accessibility and standards review — December 16, 2026

Existing strengths include semantic landmarks, one primary heading per page,
native navigation links, a keyboard skip link, visible focus styles, descriptive
image alternatives, system reduced-motion support, WebGL fallbacks, and video
playback controls. Layout tests cover widths from 320px to 1920px.

The review found small muted text on the pink Fluent background at **4.35:1**
contrast, below the **4.5:1** requirement. The shared muted color is now darker.
The continually moving About illustrations now have a pause/resume control.
Search and non-JavaScript access are improved by the static page build.

`tests/accessibility.spec.js` scans the homepage and both case studies with axe
at 320px and 1440px using WCAG 2.2 A/AA tags, with reduced motion enabled and the
case-study disclosure expanded. It also verifies keyboard pause behavior.
`tests/seo.spec.js` checks content and navigation without JavaScript, metadata,
sitemap entries, and analytics filtering. The existing suite covers animated
navigation, media, responsive layouts, loader recovery, and WebGL fallback.

These automated checks do not establish full WCAG conformance. Manual screen-reader
testing, browser zoom/text-spacing checks, and deployed Core Web Vitals remain
follow-up work. The Three.js scene is still a substantial deferred download
(roughly 571 kB minified / 144 kB gzip in the reviewed build), and the introductory
loader can delay access on slow devices. No live-site performance score or
production indexing status was measured without the public URL.
