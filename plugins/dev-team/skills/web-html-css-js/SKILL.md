---
name: web-html-css-js
description: Plain HTML, CSS and JavaScript (and light tooling like Vite/Astro) conventions for websites, landing pages and small web tools. Use when the project is a static or simple web site.
---

# HTML / CSS / JS

## Structure
```
index.html
assets/{css,js,img,fonts}/
```
Add Vite for bundling, or Astro for content sites, once there is more than a few pages.

## Conventions
- Semantic HTML (header, nav, main, section, article, footer); one `<h1>`; labels on every form control; `alt` text on images.
- CSS: custom properties for colors/spacing/type; mobile-first; flexbox/grid; no !important wars; respect `prefers-color-scheme` and `prefers-reduced-motion`.
- JS: ES modules, `const`/`let`, no globals, event delegation, `fetch` with error handling. No inline handlers. Avoid heavy dependencies for small tasks.
- Performance: compress/size images (WebP/AVIF), lazy-load below the fold, minimal render-blocking CSS/JS.
- SEO/meta: title, description, viewport, Open Graph tags, favicon.
- Accessibility: keyboard navigable, visible focus, contrast ≥ 4.5:1.
- Security: escape/sanitise anything inserted into the DOM (no raw `innerHTML` with user data); set CSP where hosting allows.

## Checks
- Open in browser at 360px, 768px and 1280px widths.
- Lighthouse (performance, accessibility, SEO) and an HTML validator.
- With a toolchain: `npm run build`, `npm run lint`.
