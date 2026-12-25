# Web Vitals & Performance — Cheat Sheet

> **In one line:** Google's three numbers for how a page *feels*: does it load fast, react fast, and stay still?

## LCP, INP and CLS

| Metric | Question it answers | Good |
|---|---|---|
| **LCP** — Largest Contentful Paint | When does the main content (big image or text) show? | ≤ 2.5 s |
| **INP** — Interaction to Next Paint | After a click or tap, how fast does the screen react? | ≤ 200 ms |
| **CLS** — Cumulative Layout Shift | How much does content jump around? | ≤ 0.1 |

- **INP replaced FID** in March 2024.
- Google uses the **75th percentile** of real visitors.

> **Example** A slow photo affects LCP. A delayed filter click affects INP. A banner that pushes the button down affects CLS.

## Lab tests vs field measurements

- **Lab** — one test run on your machine (Lighthouse, DevTools). Good for finding causes.
- **Field** — real users' data (PageSpeed Insights, Chrome UX Report, the `web-vitals` library). This is what Google ranks on.

> **Example** The developer's laptop is fast, yet mobile visitors see a slow page. Use real device data to choose what to investigate.

## Largest Contentful Paint

- Faster server and a CDN.
- Preload the main image; give it `fetchpriority="high"`.
- Don't lazy-load the main image.
- Smaller images (WebP/AVIF, right size).
- Less render-blocking CSS/JS (`defer` scripts).
- Server-side rendering so content is in the first HTML.

> **Example** Make the main product photo discoverable in the original HTML. Compare loading time on the same mobile connection.

## Interaction to Next Paint

- Split long JavaScript tasks (> 50 ms) into smaller ones.
- Ship less JavaScript (code splitting, remove unused libraries).
- Move heavy work to a **Web Worker**.
- Show feedback first, do the heavy work after.

> **Example** If filtering freezes typing, split the work into smaller tasks or move heavy calculations to a worker.

## Cumulative Layout Shift

- Always set `width`/`height` (or `aspect-ratio`) on images, videos and ads.
- Reserve space for banners and embeds.
- Load fonts well (`font-display: swap`, preload).
- Animate with `transform`, not `top` or `height`.

> **Example** Give an image its width and height before download. The browser reserves its space and the next paragraph stays still.

## Measuring a regression

Lighthouse, PageSpeed Insights, DevTools Performance panel, WebPageTest, Search Console.

> **Example** Compare field data before and after release. Reproduce the affected interaction with a Performance recording.
