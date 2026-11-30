# Phakula M Attorneys – redesigned static site

Plain HTML, CSS and JavaScript. No build tool or internet connection is needed. It opens straight from disk (`file://`), but **use `python3 -m http.server` for a true preview**: over file://, Chrome logs harmless console errors for the font preload and the web manifest, and may fall back to system fonts.

## Open it on Linux Mint
1. Unzip `Phakula_M_Redesign.zip`, e.g. into `~/Documents/phakula`.
2. Open the `redesign` folder in the file manager and double-click `index.html`. It opens in Firefox or Chrome.
   - Or, in a terminal (keep the quotes if your path has spaces): `xdg-open "$HOME/Documents/phakula/redesign/index.html"`
3. Optional local server (closer to how it behaves when hosted): `cd "$HOME/Documents/phakula/redesign" && python3 -m http.server 8000`, then browse to http://localhost:8000. Press Ctrl+C to stop it.

## Structure
- `*.html` – 13 pages (9 originals redesigned, plus privacy-policy, paia-manual, cookie-policy, legal-notice). These are **generated** – edit `build/pages/*.html` (page content), `build/pages.json` (titles, descriptions, banners) or `build/build.py` (shared header, footer, cookie banner, meta, JSON-LD), then run `python3 build/build.py`. That keeps the header and footer identical on every page.
- `assets/style.css`, `assets/site.js` (menu, accessibility tools, cookie notice, forms, directory filter, vCard, topic finder), `assets/calc.js` (calculator maths, unit tested).
- `assets/fonts/` – self-hosted Inter and Cormorant Garamond (SIL OFL licences included). Nothing loads from Google.
- `sitemap.xml`, `robots.txt`, `assets/img/favicon.svg`, `apple-touch-icon.png`, `og-image.png` (1200×630).
- `tests/qa_results.json` – latest QA run.
- `tests/calc.test.js` – run `node tests/calc.test.js`. Lint configs are in `tests/lint/`.

## Before launch: [CLIENT TO CONFIRM]
Search for `CLIENT TO CONFIRM` (yellow tags on screen). Every one needs real data or removal: LPC registration number, Fidelity Fund certificate, B-BBEE level, the Information Officer, legal form/registration and VAT number, staff names and qualifications, other offices, the mining practice, criminal/bail work, retention periods and the production domain (`BASE` in `build/build.py`, currently `https://phakulamattorneys.co.za/`). An attorney must approve the privacy policy, PAIA manual and legal notice wording.

## Forms
The contact, careers and newsletter forms validate input, require the POPIA consent box, and then (**demo mode**, clearly labelled) open the visitor's email app with a pre-filled message to info@phakulamattorneys.co.za. Nothing is sent by the website itself. For production, connect a backend (Formspree, Netlify Forms or a PHP endpoint): add `action`/`method` to the form and replace the mailto section of `initForms()` in `assets/site.js` with a `fetch` POST. The newsletter needs a real mailing list with an unsubscribe link before it goes live.

## Calculators
- Prescribed interest: default 10.25% a year from 1 March 2026 (GN 3887 of 2026, GG 54520). When a new Gazette notice is published, update `PRESCRIBED_RATE` in `assets/calc.js` and the text in `build/pages/calculator.html`. The in duplum cap is applied. It uses a single rate for the whole period and warns when the start date is earlier than the rate date.
- Executor's fee: reg 8(1) of GN R473 of 1972. 3.5% of gross assets plus 6% of income, a minimum of R350, a maximum tariff, and VAT only when the VAT-vendor box is ticked.
- Input limits (`MAX_AMOUNT`, `MIN_YEAR`, `MAX_YEAR`, `LONG_PERIOD_DAYS` in `assets/calc.js`): amounts above R10 billion and dates outside 1900 to 2100 are rejected with a plain message, and the interest result warns when the period is longer than 30 years. Without these, absurd inputs printed in scientific notation (for example R1e+300) or ran to year 9999.

## Photos
Supplied by the firm on 30 Nov 2026. Originals are not stored in the repo; only web-sized copies.
- **Founder and managing director** (`assets/img/founder-*`): used everywhere the founder appears. The supplied file had a fake "transparent" checkerboard baked into the JPEG, so the background was replaced with a soft warm-grey studio gradient. Sizes: `founder-4x5-450/720` (About page), `founder-headshoulders-4x5-240/480` (Our people card), `founder-1x1-96/192` (Contact avatar). WebP + JPG each. Alt text doesn't name the person until the name is confirmed.
- **Home hero photo** (`assets/img/justice-*`): Lady Justice statue with a gavel. 4:5 for phones and desktop, 16:9 for tablets.
- **Section backgrounds** (`assets/img/backgrounds/`), shown behind a navy overlay through `::before` rules in `assets/style.css` ("Photo backgrounds"):
  - `library-960/1920`: law library, home hero (about 15% visible).
  - `books-800/1600`: law-report spines, lightly blurred so the lettering isn't legible, on every inner page banner.
  - `scales-700/1400`: scales of justice, right half of the footer, fading into navy (full width but fainter on phones).
  - The overlays keep text contrast at the same level as plain navy. The backgrounds switch off in high-contrast mode, Windows forced colours and print.
- `assets/img/placeholders/` holds AI-generated fictional people for mock-ups only (see its README) and must never be shown as staff. Delete it before launch.
- The earlier interim photos (`a-*` and `b-*`, from a car park and car interior) were removed.

### Swapping in new photos
1. Export each image at the listed widths in both WebP and JPG (JPG ≤ 80 KB): portrait 4:5 (240/480 for cards, 450/720 for profiles), avatar 1:1 (96/192), hero 16:9 desktop + 4:5 mobile (640/1280/1920) once the professional shoot is done.
2. Put them in `assets/img/` and update the `<picture>` blocks in `build/pages/about.html`, `directory.html` and `contact.html`. For the hero, replace `{{HERO_SVG}}` in `build/pages/index.html` with a `<picture>` (place-based or environmental shot only, subject on the right third).
3. Adjust `object-position` in `assets/style.css` (`.profile-photo img`, `.avatar-photo img`, `.contact-person img`) so the eyes sit in the upper third.
4. Run `python3 build/build.py`.

### Professional shoot brief (recommended)
The current photos are interim (car park and car interior, with visible number plates and signage in the source images). Book the 7-shot brief in `reports/photography.md` §3: a studio headshot on warm grey (4:5 and 1:1), a three-quarter office portrait, a hero environmental shot at the High Court (16:9 with the subject on the right third, plus 4:5), a library shot for Insights, a reception or team shot, and detail shots. Use neutral grading at 5200–5600 K, get a signed model release (no AI or synthetic use), and deliver files with a long edge of at least 4800 px.

## Logo and icons (demo redesign, Oct 2026)
- `assets/img/logo/` holds the logo set:
  - `logo-horizontal.svg` (light backgrounds) and `logo-horizontal-reversed.svg` (dark backgrounds, used in the footer)
  - `logo-stacked.svg` and `logo-stacked-reversed.svg`
  - `logo-header.svg` (the header lockup, without the tagline)
  - `logo-mark.svg` (diamond, column and PM) and `logo-mark-small.svg` (simplified PM mark for 16–48 px)
  - `logo-stacked.png`
- All lettering is converted to outlines from Cormorant Garamond, so the files don't depend on any font. Regenerate them with `python3 build/logo.py`, which needs fontTools and the Cormorant .woff files.
- The column is brass rather than ivory, so it doesn't read as a letter "I" between P and M.
- Icons: `assets/img/favicon.svg`, `favicon.ico` (16, 32 and 48 px), `assets/img/apple-touch-icon.png` (180), `assets/img/android-chrome-192.png` and `-512.png`, `site.webmanifest`, and `assets/img/og-image.png` (1200×630).
- The logo is a demo for the firm's approval. It is based on the firm's existing diamond-and-column logo.

## Accessibility controls
- The round button at the bottom right of every page, above the WhatsApp button, opens the High contrast, A+, A− and Reset controls. Escape closes it.
- Settings are kept for the browser tab. If the visitor accepts the cookie notice, they are also remembered on the device.
- While the cookie notice is showing, the fixed buttons move up above it.

## Before launch: delete the placeholders folder
Delete `assets/img/placeholders/` before deployment. It contains AI-generated fictional portraits for layout mock-ups only. No page links to them, but deleting the folder means they can't be indexed or reused by mistake.

## Storage
- `pm_a11y` (text size and contrast) is a functional setting the visitor requests. It is always saved in localStorage, and choosing Reject does not delete it. Reset clears it.
- `pm_cookie_choice` records Accept or Reject.
- No optional cookies exist yet. If analytics are ever added, they must load only after Accept.

## Interest calculator
It deliberately applies one rate to the whole period, and the page and each result say so. Do not add further rates to `PRESCRIBED_RATE` until the Government Gazette notice has been confirmed. (10.5% from 1 July 2026 is unverified.)
