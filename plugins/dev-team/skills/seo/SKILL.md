---
name: seo
description: Search engine optimisation rules and checklist for website projects (static sites, Django/Flask sites, SPA/SSR frameworks): technical SEO, on-page markup, structured data, social cards, sitemap/robots, performance and Core Web Vitals, accessibility overlap, and how to verify. Use when building or changing any public website or landing page.
---

# SEO for website projects

Apply to public, indexable pages. Skip indexing rules for private/app-only pages (login, dashboards): mark those `noindex`. Keep the markup honest: no hidden text, keyword stuffing, fake reviews, or misleading structured data.

## 1. Page basics (every indexable page)
- `<title>`: unique, ~50-60 characters, primary topic first, brand last (`Topic | Brand`).
- `<meta name="description">`: unique, ~120-160 characters, a useful summary that invites the click.
- `<html lang="en">` (correct language code) and `<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Exactly one `<h1>` matching the page intent; logical `h2`/`h3` hierarchy; no skipped levels for styling.
- `<link rel="canonical" href="https://example.com/page/">` on every page (absolute URL, one canonical form: pick https, www or not, trailing slash or not, and redirect the others with 301).
- Semantic landmarks (`header`, `nav`, `main`, `article`, `footer`); descriptive link text (not "click here"); real `<a href>` links for navigation, not JS-only click handlers.
- Images: meaningful `alt`, explicit `width` and `height`, modern formats (WebP/AVIF), `loading="lazy"` below the fold (not for the main above-the-fold image).
- Friendly URLs: lowercase, hyphen-separated, short, stable. Redirect (301) when a URL changes; never leave broken internal links; custom 404 page that returns a real 404 status.

## 2. Crawling and indexing
- `robots.txt` at the site root: allow public content, disallow admin/private paths, and point to the sitemap (`Sitemap: https://example.com/sitemap.xml`). `robots.txt` does not hide pages; use `noindex` or auth for that.
- `sitemap.xml`: absolute canonical URLs of indexable pages only, with `lastmod`; regenerate on content changes (framework plugin or a small build script).
- `<meta name="robots" content="noindex, nofollow">` (or `X-Robots-Tag`) on private, thank-you, search-result, and staging pages. Never ship a staging `noindex`/`Disallow: /` to production, or the reverse.
- Content must be in the HTML a crawler receives. For SPAs (React/Vue) use SSR/SSG (Next.js, Nuxt, Astro) or prerendering for public pages; client-only rendering with empty HTML hurts indexing.
- Pagination and filters: give each indexable page a self-referencing canonical; avoid infinite URL variants from query parameters.

## 3. Structured data (JSON-LD)
- Add `<script type="application/ld+json">` that matches visible page content. Common types: `Organization`/`LocalBusiness` (home), `WebSite`, `BreadcrumbList`, `Article`/`BlogPosting`, `Product` (+ `Offer`), `FAQPage` only where an FAQ is really visible, `Event`.
- Validate with Google's Rich Results Test / Schema.org validator. Wrong or invented data (ratings, prices) can cause penalties.

## 4. Social sharing
- Open Graph: `og:title`, `og:description`, `og:type`, `og:url`, `og:image` (absolute URL, ~1200x630), `og:site_name`.
- Twitter/X card: `twitter:card` (`summary_large_image`), plus title/description/image if they differ.
- Favicon set and `<meta name="theme-color">`.

## 5. Performance and Core Web Vitals (ranking and conversion factors)
Targets (75th percentile): LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1.
- LCP: optimise the hero image/text (right size, `fetchpriority="high"`, preload critical font/image), fast server response, compression (gzip/brotli), caching headers, CDN where available.
- CLS: reserve space for images, embeds, ads and fonts (`width`/`height`, `font-display: swap`, size-adjust fallbacks); no layout shifts from late-loading banners.
- INP: keep main-thread JS small; defer non-critical scripts (`defer`/`async`), split bundles, avoid long tasks.
- Minify and bundle CSS/JS; inline only small critical CSS; remove unused third-party scripts; self-host fonts and limit weights.
- Use HTTPS everywhere, HSTS, and no mixed content.

## 6. Mobile, accessibility, internationalisation
- Mobile-first responsive layout, tap targets >= 44 px, readable font size without zoom.
- Accessibility overlaps with SEO (alt text, headings, labels, contrast); see `accessibility-and-i18n`.
- Multi-language: separate URLs per language, `hreflang` alternates (including self and `x-default`), localised titles/descriptions; do not auto-redirect crawlers by IP/language.

## 7. Content guidance (tell the user, don't invent)
- Write for people first; one clear search intent per page; unique content (no duplicated pages or boilerplate); meaningful internal links between related pages.
- Do not invent keywords, stats, reviews, or claims. Ask the user for target keywords, audience, location (local SEO), and brand name; if unknown, use clear topic wording and flag it in the report.
- Analytics and consent: if analytics/tag manager is added, respect cookie-consent rules; mention it to the user, do not add trackers unasked.

## 8. Stack notes
- **Plain HTML/CSS/JS:** hand-write head tags per page (or a small include/build step); keep a single `sitemap.xml` and `robots.txt` in the root.
- **Astro / Next.js / Nuxt:** use their metadata APIs and sitemap/robots plugins; prefer static generation for public pages; use the framework image component.
- **Django:** `django.contrib.sitemaps`, template blocks for `title`/`description`/`canonical`, `get_absolute_url`, `SECURE_*` settings, 301 redirects via `redirects` app or middleware, `X-Robots-Tag` for private areas.
- **Flask:** Jinja base template with metadata blocks, a `/sitemap.xml` and `/robots.txt` route, `url_for(..., _external=True)` for canonical/OG URLs.
- **Electron/mobile apps:** SEO does not apply to the app itself; apply it to the marketing site.

## 9. Verify before reporting (use what is installed; local URLs only)
- Serve the site locally and check: `curl -sI http://127.0.0.1:<port>/` (status, cache, compression, canonical redirects), `curl -s http://127.0.0.1:<port>/robots.txt`, `.../sitemap.xml`.
- Lighthouse (SEO, Performance, Accessibility, Best Practices): `npx lighthouse http://127.0.0.1:<port>/ --only-categories=seo,performance,accessibility,best-practices --chrome-flags="--headless" --output=json --output-path=seo-report.json`. Aim for SEO 95+ and fix anything flagged. If it cannot run (Chrome/Node missing), say so and rely on the manual checklist.
- Playwright (installed under `%USERPROFILE%\security-tools\playwright`) can check rendered `title`, `h1` count, canonical, meta tags, broken links, and image `alt` across pages.
- Check every page against the checklist: unique title and description, one h1, canonical, lang, alt text, valid JSON-LD, OG tags, no broken links, 404 returns 404.
- Note what could not be tested: real-world ranking and Core Web Vitals field data need the live site and Search Console, which this environment does not have.

## Report
In the final report list: pages checked, Lighthouse scores (or "not run"), fixes made, open issues, and what the user must supply (target keywords, domain, brand, social image) or do manually (Search Console, sitemap submission, analytics).
