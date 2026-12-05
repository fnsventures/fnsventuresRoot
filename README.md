# F & S Ventures — Corporate Website

Static marketing site for [F & S Ventures](https://fnsventures.in), a partnership firm building community-focused businesses across energy retail, wellness, and sustainable agriculture.

## Pages

| File | Purpose |
|------|---------|
| `index.html` | Home — hero, about bento, ventures, roadmap, contact form |
| `promoters.html` | Founders' story, photo collage, and promoter profiles |
| `core-values.html` | Integrity, service excellence, long-term responsibility |
| `long-term-vision.html` | Community impact and sustainable expansion |
| `bishnupriyafuels.html` | Bishnupriya Fuels launch placeholder |
| `beautysalon.html` | Beauty salon coming-soon page |
| `efarm-chicken.html` | eFarm poultry venture coming-soon page |
| `privacy.html` | Privacy notice |
| `404.html` | Not-found page (served automatically by GitHub Pages) |

## Project structure

```
├── src/                    # Page sources (edit these)
├── partials/               # Shared header, footer, fonts, scripts
├── index.html              # Built pages (generated — do not edit by hand)
├── promoters.html
├── core-values.html
├── long-term-vision.html
├── bishnupriyafuels.html
├── beautysalon.html
├── efarm-chicken.html
├── scripts/build-html.js   # Assembles src/ + partials/ → root *.html
├── css/style.css           # Shared styles
├── fonts/                  # Plus Jakarta Sans & Space Grotesk (woff2, font-display: swap in CSS)
├── js/main.js              # Nav, theme, reveals, motion effects, lightbox, forms
├── images/about/           # Founder and promoter photography
└── CNAME                   # Custom domain (fnsventures.in)
```

Shared chrome lives in `partials/`:

| Partial | Purpose |
|---------|---------|
| `head.html` | Theme bootstrap script, favicon, font preloads, stylesheet |
| `header.html` | Site header, nav, theme toggle, mobile overlay menu, scroll progress |
| `footer.html` | Multi-column footer and back-to-top button |
| `ambient.html` | Animated gradient/grid background used in page heroes |
| `skip-link.html`, `scripts.html` | Accessibility skip link, `js/main.js` |

Includes can pass variables, e.g.
`<!-- @include partials/header.html home="index.html" base="index.html" nav="values" -->`.
Inside a partial, `{{base}}` is replaced by the attribute value and `{{nav:values}}`
becomes `aria-current="page"` on the matching page.

## Design system

- **Palette** — navy & gold, defined as tokens on `:root` in `css/style.css`, with a
  light theme (`[data-theme="light"]` and `prefers-color-scheme`). The header toggle
  remembers the visitor's choice in `localStorage`.
- **Type** — fluid `clamp()` scale; Space Grotesk for display, Plus Jakarta Sans for
  body, a system serif italic (`.accent`) for highlighted words.
- **Motion** — cross-page View Transitions, split-text hero headline, scroll reveals
  (`.reveal`, `--d` sets stagger), count-up stats (`data-count`), cursor spotlight
  (`data-spotlight`), 3D tilt (`data-tilt`), magnetic buttons (`data-magnetic`),
  marquee, animated roadmap, photo lightbox. All motion is disabled under
  `prefers-reduced-motion`, and content stays visible if JavaScript fails.
- **Forms** — the site is static, so the enquiry and "notify me" forms open the
  visitor's email app or WhatsApp with a pre-filled message; no data is sent to a
  third party.

## Local development

**Edit pages in `src/`**, then build:

```bash
npm run build
```

This writes the deployable HTML files at the project root. Serve the root with any static file server:

```bash
# Python
python3 -m http.server 8080

# Node (npx, no install)
npx --yes serve .
```

Open `http://localhost:8080` and navigate the site.

## Deployment

The site is configured for **GitHub Pages** with a custom domain via `CNAME` (`fnsventures.in`).

1. Run `npm run build` so root HTML matches `src/` and `partials/`.
2. Push changes to the repository's default branch.
3. In GitHub → **Settings → Pages**, set the source to the branch root.
4. Ensure DNS for `fnsventures.in` points to GitHub Pages.

Typography is self-hosted under `fonts/` and icons are inline SVG, so the site makes
no third-party requests.

## Editing content

- **Copy and sections** — edit the matching file under `src/`, run `npm run build`, then commit both `src/` and the generated root `.html` files.
- **Header / footer / social links** — edit `partials/*.html`, rebuild.
- **Per-page meta (title, OG tags)** — stays in each `src/*.html` `<head>`; only fonts/CSS are shared via `partials/head-fonts.html`.
- **Styles** — `css/style.css` uses CSS custom properties in `:root` for colours, spacing, and typography.
- **Behaviour** — `js/main.js` handles the menu, theme toggle, scroll-spy, reveals and all interactive effects.

To add a page: create `src/your-page.html` with `<!-- @include partials/... -->` markers (copy an existing `src/` file as a template), run `npm run build`.

## Contact

- WhatsApp: [+91 96689 13299](https://wa.me/919668913299)
- Email: [official@fnsventures.in](mailto:official@fnsventures.in)
