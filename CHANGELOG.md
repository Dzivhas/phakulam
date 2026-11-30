# CHANGELOG – Phakula M Attorneys redesign (16 Oct 2026)

## 30 Nov 2026 – calculator input limits

| Change | Findings addressed |
|---|---|
| Calculators reject amounts above R10 billion (assets, income, capital, prior interest) instead of printing scientific notation | Launch readiness report §3.2 |
| Interest calculator rejects dates outside 1900–2100 and warns when the period is longer than 30 years | Launch readiness report §3.3 |
| `max` attributes added to the calculator inputs; 5 new unit tests (22 in total) | Launch readiness report §3.2, §3.3 |

## 30 Nov 2026 – firm photos

| Change | Why |
|---|---|
| Founder and managing director's photo (background cleaned) on About, Our people and Contact; interim `a-*`/`b-*` photos removed | Owner supplied the official profile photo |
| Lady Justice photo replaces the column illustration in the home hero | Owner supplied law-themed photos |
| Faint photo backgrounds behind navy overlays: library (home hero), law reports (page banners), scales (right half of footer); off in high-contrast, forced-colours and print | Owner asked for subtle, transparent section backgrounds |


Report keys: **CR** = code_review.md, **JS** = js_functionality.md, **VL** = visuals_layout.md, **BM** = law_firm_benchmark.md §6 (MUST/SHOULD numbers), **IMG** = imagery_report.md / photography.md.

| Change | Findings addressed |
|---|---|
| Forms: `name` attributes, JS validation with inline `aria-invalid` errors, required POPIA consent linked to the privacy policy, demo mailto hand-off clearly labelled, `role=status` output built with textContent | CR C1, M8; JS C1, H2; VL P1-1; BM M9 |
| New privacy-policy.html (s 18 items, Information Officer placeholder, Information Regulator) | CR C2; BM M5 |
| New paia-manual.html (s 51 template headings, Form 2); the fake ZIP/alert download was removed and replaced with a document status table | CR C3; JS H3; BM M4, M5 |
| Cookie notice on every page with Accept/Reject, no consent by browsing, stored choice, footer "Cookie settings", no third-party loads, cookie-policy.html | CR C4; JS H2; VL P1-7; BM M6 |
| legal-notice.html: ECTA s 43 table, LPC Code link, disclaimer, complaints | CR C5; BM M5 |
| One generated header and footer (build/build.py) on all 13 pages, with a Legal footer row and banking-fraud warning | CR H1, H2, M1; VL P2-1; BM M12 |
| Superiority/scale wording removed (Premier, Elite, high-tier, Institutional Leadership, Pioneering, Expert, Pan-African, SADC, "encrypted routing") | CR H3, H4; BM M1 |
| Sandton/Pretoria desks removed and flagged; Pretoria described as correspondent attorneys [CLIENT TO CONFIRM]; mining and criminal/bail flagged | CR H4; BM M2 |
| Executor fee: reg 8(1) GN R473 of 1972, maximum tariff, 6% income, R350 minimum, optional VAT, input validation, 2-decimal output | CR H5; JS H1, M5 |
| Interest: default 10.25% from 1 Mar 2026 (GN 3887), date inputs, in duplum cap including prior arrears, validation, disclaimer | CR H6; JS C2, H4, M5 |
| Fidelity Fund wording corrected to s 84 LPA; "total client fund security" removed | CR H7 |
| Fake "AI Legal Precedent" engine replaced with a labelled keyword "Find a topic" (textContent only, no XSS) | CR H8; JS H3, M1; VL P1-8, P2-12; BM M3 |
| "Double opt-in" claim removed; newsletter has an explicit unticked opt-in and unsubscribe statement | JS H3; CR M8 |
| Palette navy #0F2A44 / ivory #FAF8F3 / brass #8A6A1F (light) and #D4B266 (dark); no gold text on white | CR H9; VL P1-4, P2-8; BM M11 |
| `:focus-visible` outlines, skip link, `<main id="main">`, `lang="en-ZA"`, aria-current, labelled controls | CR H10, M10; VL P1-5, P1-6, P2-2 |
| High-contrast mode rebuilt with separate text and surface tokens (no black-on-black) | VL P1-3 |
| Nav cut to 6 items + CTA, `nowrap`, collapses below 1280 px; 48 px toggle with aria-controls, Escape and link-click close | VL P1-2, P1-9; JS M3; BM S13, S14 |
| A+ capped at 130%, no horizontal overflow at 1440 | VL P1-2 |
| 48 px buttons/inputs, 20 px checkboxes, 44 px footer/utility links | VL P2-6 |
| Fluid type scale, Cormorant Garamond headings + Inter body, self-hosted woff2 with font-display:swap | VL P2-7, P2-11; CR M6; BM S19, S20 |
| 12-column 1200 px grid, card actions pinned to the bottom, spacing tokens | VL P2-4, P2-9, P3-1, P3-2 |
| Emoji replaced with inline SVG icons (`aria-hidden`) | VL P2-10; BM M11 |
| Career pathway uses radio cards (keyboard-accessible), no global `event` | CR L4; JS M2, L1; VL P2-5 |
| Directory filter with "Showing n of N" live status and empty state; candidate attorney labelled as not admitted | JS M4; BM M8 |
| vCard: blob URL revoked, link attached to the page | JS L3; CR L5 |
| WhatsApp: one honest link, `noopener`, confidentiality note, never covered by the banner | JS L5; VL P1-7; BM M10-row |
| No inline handlers (CSP-ready); `transition: all` removed; reduced-motion media query | JS L2; VL P3-3, P3-7, motion |
| Meta descriptions, canonical, OG/Twitter, favicon, apple-touch-icon, og-image 1200×630, sitemap.xml, robots.txt, LegalService JSON-LD (Article graph on Insights, replacing invalid LegalArticle) | CR M2–M5 |
| Broken anchors fixed (#mining-insight, #corporate-insight removed; all anchors verified) | CR M7 |
| Heading order fixed (trust titles as `<p>`, footer `h2.footer-heading`) | CR M11; VL P2-3 |
| Raw `&`, button `type`, redundant roles, tel/mailto links, dynamic year | CR L1–L3, L8 |
| Photos: user-supplied edits only, `<picture>` WebP+JPG, srcset/sizes, focal points, JPG ≤ 80 KB; no images from reports/imagery/ | IMG; parent instruction |
| Invented "Thabo Mokoena" placeholder removed from the contact form | parent instruction |

## Round 3 (16 Oct 2026, 09:50)
- New logo set: SVG outlines; navy, ivory and brass; diamond and column with a clear PM, fixing the "PA" reading. Includes light, reversed and stacked versions, the mark, favicon.svg/.ico, apple-touch and android icons, a web manifest and a new OG image. Wired into every header (light) and footer (reversed).
- Header: logo pinned left, burger pinned right at every width where it shows (QA checks both edges, within 1 px).
- Accessibility controls moved from the utility bar to a fixed bottom-right dock above WhatsApp: 44 px targets, aria-expanded, Escape to close, settings persisted, offset above the cookie banner.
- Cookie banner no longer reserves right-hand padding, because the fixed buttons now sit above it.

## Round 4 (16 Oct 2026, 10:30): fixes from round2_code / round2_js / round2_visuals
- High-contrast mode swaps in a reversed header logo (R2-H1, VL P1-1).
- Header at 320 px: the logo no longer squashes and the burger no longer shrinks (`flex:none`, `min-width:0`, 452×56 image attributes). Below 480 px the header shows the compact PM mark plus live text (VL P1-2, P2-3).
- `.btn` can wrap, so A+ at maximum causes no horizontal overflow at any width (R2-M1, VL P1-3).
- WhatsApp and the accessibility dock are hidden while the mobile menu is open, using `body.menu-open` rather than relying on `:has()` (R2-M2, VL P1-4).
- Mobile menu: focus moves to the first link on open and Tab cycles within the toggle and links. Escape and outside click close it, and it closes when resized to desktop (JS M1, R2-L2).
- Accessibility panel: outside click and focus leaving close it. Escape is handled in the capture phase so only the topmost control closes (JS L1, L4, P2-4, R2-L2). It shows a visible open state in high contrast (R2-L1, P2-5).
- Display settings are always saved in localStorage as a functional setting. Reject no longer deletes them, and the cookie policy is updated (JS M2, R2-L3).
- Compact cookie banner with shorter copy on small screens (P2-1).
- Tap targets are at least 44 px: footer links, jump links, contact and map links, nav links. Radios are 20 px and the burger border is 1.5 px (P2-2, P3-1, P3-5).
- Tables scroll with a shadow cue and are keyboard-focusable regions (P2-6).
- Privacy policy: the s 72 wording is now conditional on the s 72(1) grounds, with a [CLIENT TO CONFIRM]. The rights citation is corrected to ss 11(2)(b), 11(3), 23 and 24 (R2-M3, R2-L4).
- ECTA s 43(1)(e): added an address-for-service row with [CLIENT TO CONFIRM] (R2-M4).
- Interest calculator: still a single rate, with a clear "rates change, apply the rate per period" note on the page and in every result. The result shows prior arrears and "capital + all interest". The default end date uses SAST. No unverified rates added (JS M3, L2, L3).
- Footer: a tagline-free reversed lockup at 300 px, with the tagline as live text (R2-L7).
- Manifest: icons are `any`, plus a separate padded maskable 512 (R2-L6). README covers the file:// console notes (R2-L5) and deleting the placeholders folder before launch (P3-4).
- Not changed: forms remain demo mailto (JS M4, needs a backend); no prescription calculator (round-1 M7).
