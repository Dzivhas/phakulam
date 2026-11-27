# Phakula M Attorneys – Consolidated Website Review

*16 October 2026. This report brings together five specialist reviews: Code Reviewer (CR), JavaScript & Functionality (JS), Visuals/Layout/Responsiveness (VL), Style Researcher benchmark (BM) and Image organiser (IMG). Duplicate findings are merged. Line references are to the original `/workspace/law/src/` files.*

**Severity:** Critical = broken function or legal/compliance exposure · High = misleading content, a WCAG AA failure or a major defect · Medium = significant gap · Low = polish.

## 1. Summary

| | Count (after de-duplication) |
|---|---|
| Critical | 9 |
| High | 14 |
| Medium | 14 |
| Low | 10 |

Tool results on the original site:
- html-validate: 128 errors.
- stylelint: 148 errors (formatting only).
- eslint: 8 errors, of which 2 are real.
- Links: 2 broken anchors.
- Contrast: gold #C59B27 on white is 2.6:1, which fails.
- Console: no load errors.

The original looked complete, but **none of its forms worked**, **8 of 9 pages lacked the footer, cookie banner and legal links**, the mandatory POPIA/PAIA/ECTA content was missing, both calculators gave legally wrong results, and the marketing copy breached the LPC Code. **All of this is fixed in the redesign** (section 5).

## 2. Findings

### Critical
| # | Issue | Where | Sources |
|---|---|---|---|
| C1 | Contact, careers and newsletter forms have no action, `name` attributes or handler, and `novalidate` disables `required`. Submitting reloads the page and the data is lost, including urgent "bail" requests. | contact.html:93-118 (form :102), careers.html:87-123, insights.html:133-143; script.js (no handler) | CR C1, JS C1, VL P1-1, BM §1#9 |
| C2 | No POPIA privacy policy and no named Information Officer (s 18). There is only a 3-bullet clause. | compliance.html:76-84 | CR C2, BM §1#6 |
| C3 | No PAIA s 51 manual. The "download" is only an `alert()`. | compliance.html:69; script.js:226-228 | CR C3, JS H3, BM M4 |
| C4 | Cookie banner relies on "by continuing to browse you consent", has no Reject, appears on index only, and Google Fonts load before consent. | index.html:228-238; script.js:127-148 | CR C4, JS H2, VL P1-7, BM M6 |
| C5 | No ECTA s 43 disclosure and an inadequate LPC disclaimer (no registration number or Code link). | all pages | CR C5 |
| C6 | Interest calculator defaults to 11.25% (stale; GN 3887 of 2026 sets 10.25% from 1 Mar 2026) and has no in duplum cap: R100k over 15 years gives R153,750 interest. | calculator.html:101; script.js:195-208 | JS C2, CR H6 |
| C7 | Marketing claims of superiority or scale ("Premier", "Elite", "high-tier", "Institutional Legal Leadership", "Pioneering", "Expert", "Pan-African") are prohibited by the LPC Code 7.2.5. | index.html:6,7,86,135; style.css:3; insights.html:6,38; about.html:53,63 | CR H3, BM M1 |
| C8 | Unverifiable offices and claims: Sandton and Pretoria "desks", "SADC desk", B-BBEE Level 1 / 135%, "POPIA & FICA Verified", staff degrees. | index.html:33,112-156; about.html; directory.html | CR H4, M9; BM M2, M7 |
| C9 | Fake "AI Legal Assistant & Precedent Search" (keyword if/else presented as AI analysis, with some wrong answers), and the query is written into the page with `innerHTML` (self-XSS). | index.html:65-77; script.js:59-89 (XSS :83) | CR H8, JS H3/M1, VL P2-12, BM M3 |

### High
| # | Issue | Where | Sources |
|---|---|---|---|
| H1 | Executor tariff cites "Regulation 35" and "fixed at 3.5% + VAT". Correct basis is reg 8(1) GN R473 of 1972: a maximum of 3.5% of assets plus 6% of income, R350 minimum, VAT only if the executor is a vendor. Script also says "capped at 3.5%". | calculator.html:64-65,81-85; index.html:173; script.js:81,176-192 | CR H5, JS H1, BM M10 |
| H2 | Fidelity Fund statement cites s 86 (trust accounts) instead of s 84 LPA, and "total client fund security" overstates the cover. | index.html:107; compliance.html:68; about.html | CR H7 |
| H3 | Duplication and drift: header, top bar and footer are copied by hand into 9 files. Only index has the full footer, accessibility bar, WhatsApp widget and banner, and the top-bar text differs between pages. | index.html:15-38,182-226 vs other pages :14-22, :113-119 | CR H1/H2/M1, VL P2-1 |
| H4 | Gold text and buttons fail contrast: 2.60:1 on white, 2.48:1 on #F8FAFC, 3.80:1 on hover. | style.css:63,201-205 | CR H9, VL P1-4, BM 3.8 |
| H5 | High-contrast mode renders headings, nav and logo black on #111 (1.11:1). | style.css:25-34 | VL P1-3 |
| H6 | No `<main>`, no skip link, and no visible focus style (`outline:none` on inputs). | all pages; style.css:277 | CR H10, VL P1-5/P1-6 |
| H7 | **Misalignment:** at 1440 px the nav wraps, "PHAKULA M" breaks so that "M" sits alone, and the Contact button stacks. A+ overflows to 1332 px. | style.css .nav-menu/.brand-title | VL P1-2 |
| H8 | **Responsiveness:** at 375 px the "Ask AI Engine" button overflows (page is 390 px wide), and the banner is 236 px tall and covers WhatsApp. | index.html .ai-input-group | VL P1-7, P1-8 |
| H9 | Menu toggle is 25×19 px, the open menu is mostly off-screen, and there's no Escape, aria-controls or aria-expanded on inner pages. | all pages :33; script.js:13-17 | VL P1-9, JS M3, CR H2 |
| H10 | "Double Opt-In Protected" newsletter claim has no mechanism behind it, and the form has no opt-in box (POPIA s 69). | insights.html:133-142 | JS H3, CR M8 |
| H11 | Career pathway cards are clickable `<div>`s (no keyboard access), rely on the global `event`, and ignore their parameter. | careers.html:63,67; script.js:231-235 | CR L4, JS M2/L1, VL P2-5 |
| H12 | Interest uses one rate for the whole period and "days overdue" instead of dates. | script.js:195-200; calculator.html:92 | JS H4 |
| H13 | Staff naming: the candidate attorney is shown as a contactable practitioner at the "Pretoria Desk" without being identified as not admitted (Code 15.2). | directory.html | BM M8, CR H4 |
| H14 | WhatsApp is described as "encrypted routing to specific teams", but every button goes to one number, and there's no confidentiality note. | contact.html:87; index.html:244 | CR H4, BM §1#10 |

### Medium
| # | Issue | Where | Sources |
|---|---|---|---|
| M1 | Meta descriptions missing on 8 pages; no canonical, OG or favicon. | all `<head>` | CR M2/M3 |
| M2 | No robots.txt or sitemap.xml. | root | CR M4 |
| M3 | Invalid `LegalArticle` schema whose headline doesn't match the content; no LegalService schema. | insights.html:13-29 | CR M5 |
| M4 | Broken anchors: `#mining-insight` and `#corporate-insight`. | practice-areas.html:72,87 | CR M7 |
| M5 | Heading order skips levels (index 1-4-4…, footer h4). | index.html:101-123 and others | CR M11, VL P2-3 |
| M6 | 27–30 classes in the HTML have no CSS (e.g. `.active-pathway`, `.filter-controls`, `.contact-info-item`), so the selected state isn't visible and the filter panel butts against the cards. | multiple | CR L7, VL P2-4 |
| M7 | Tap targets under 44 px: access buttons 35, `.btn-sm` 32-39, footer links 20, checkboxes 13. | all | VL P2-6 |
| M8 | Hero H1 is a fixed 2.8rem and runs to 7 lines on mobile; Cinzel (all-caps) is hard to read. | style.css | VL P2-7, BM 3.7 |
| M9 | Footer disclaimer contrast 3.86:1, input borders 1.23:1, WhatsApp button 1.98:1. | style.css | VL P2-8 |
| M10 | Practitioner card buttons don't line up. | directory.html | VL P2-9 |
| M11 | Emoji used as icons and inside accessible names. | all | VL P2-10, BM M11 |
| M12 | Calculator inputs aren't validated (negative values give negative fees, results show 3 decimals, nothing is announced to screen readers). | script.js:177-198 | JS M5 |
| M13 | Directory filter has no empty state or count; "Estates" option matches no-one. | script.js:100-125; directory.html:80 | JS M4 |
| M14 | Accessibility toolbar on the home page only, and settings don't persist. | index.html:16-22 | JS M6 |

### Low
| # | Issue | Where | Sources |
|---|---|---|---|
| L1 | 70 raw `&`, plus `&A` in "M&A". | practice-areas.html:81 etc. | CR L1 |
| L2 | 33 buttons without `type`; 3 redundant roles; `aria-label` on a plain div. | index.html:16,41,53,182 | CR L2/L3/M10 |
| L3 | Inline `onclick` everywhere (blocks a CSP); inline colour styles inside JS strings. | all | CR L5, JS L2, VL P3-7 |
| L4 | vCard blob URL never revoked. | script.js:167-172 | CR L5, JS L3 |
| L5 | `alert()` used for validation; `window.open` without noopener. | script.js:68,222 | JS L4/L5 |
| L6 | Email and phone aren't mailto:/tel: links; year hard-coded; "head-quartered". | top bar, contact | CR L8 |
| L7 | stylelint formatting (148). | style.css | CR L6 |
| L8 | `transition: all`; hover transform declared but never applied; mixed spacing scale and button radii. | style.css | VL P3-1…4 |
| L9 | Fonts load after the CSS and unused weights are requested. | `<head>` | VL P2-11 |
| L10 | Placeholder name "Thabo Mokoena" in the contact form (invented person); no `<img>` alt text strategy. | contact.html:105 | IMG, BM §1#8 |

## 3. Benchmark: SA "Big 5" (Bowmans, ENSafrica, Webber Wentzel, CDH, Werksmans)
**Common traits:**
- A deep navy or blue base with one warm accent.
- Clean sans-serif typography (only NRF pairs a serif).
- Generous white space.
- Professional photography of people and offices.
- No emoji, no "AI" claims, and facts in place of adjectives.

**Common features:**
- Navigation: About · Expertise (practice areas and sectors) · People · Insights · Careers · Contact.
- A people directory with filters, profile cards and vCards.
- Insights with authors, dates and email subscription.
- A recognition strip.
- Phone numbers prominent in the utility bar.
- A footer legal cluster: Privacy, Cookies, PAIA/Access to Information, Disclaimer and Terms; cookie Accept/Decline (CDH, Werksmans); PAIA PDFs plus Forms 2/3 (Werksmans); fraud or payment-caution notices (ENS, NRF).

**Where the sector is weak:**
- Missing alt text is widespread.
- `lang` attributes are wrong (en-US).
- Phakula M can do better on accessibility.

**Differences for a small practice:**
- A clear booking funnel.
- The Fidelity Fund certificate and LPC status shown visibly.
- Plain-language practice pages.

**Gaps:**
- No PageSpeed scores (API quota exhausted).
- Paywalled ranking data.
- Only one small-firm benchmark (Schindlers) is verified.

## 4. Decisions taken
1. **Rebuilt as a static site** (13 pages) generated from one header and footer template, so the chrome can't drift again. It works over file://.
2. **Forms run in a labelled demo mode:** validation, required POPIA consent, then a mailto hand-off. No backend exists yet, and none was invented.
3. **The "AI" engine was removed** and replaced with an honest keyword "Find a topic".
4. **Unverifiable facts are kept but flagged** with yellow `[CLIENT TO CONFIRM]` tags rather than deleted or invented. The Sandton and Pretoria desks are removed from the listings.
5. **Calculators:**
   - Interest uses 10.25% (GN 3887 of 2026) with the in duplum cap and date inputs. It doesn't build a multi-rate table, because later rates (10.5% from 1 Jul 2026) are unverified.
   - Executor fee follows reg 8(1) GN R473 of 1972.
   - A prescription calculator was not added (no verified source).
6. **Navigation** has six items plus "Book a consultation". Calculators and regulatory pages moved to the footer.
7. **Design:**
   - Colours: navy #0F2A44, ivory #FAF8F3, brass #8A6A1F (light backgrounds) and #D4B266 (dark).
   - Type: Cormorant Garamond with Inter, self-hosted.
   - Layout: 12-column grid at 1200 px, 48 px controls, reduced motion respected.
   - Scroll-reveal animation was dropped to keep content always visible.
8. **Images:**
   - Only the user's edited photos are used: the about page (three-quarter 4:5, ≤450 px), the directory card (4:5 avatar) and the contact page (1:1 avatar).
   - The home hero is place-based (SVG columns). The 16:9 photo is not used.
   - No images from other firms are used, and there are no AI likenesses.
   - A professional shoot is recommended (the brief is in README).
9. **Compliance pages** (Privacy, PAIA, Cookie, Legal notice) are drafts that need attorney sign-off.

## 5. Result (redesign QA)
- **html-validate** (recommended preset): 0 errors on 13 pages.
- **stylelint** (config-standard): 0.
- **eslint**: 0.
- **Calculator unit tests**: 17/17 pass.
- **Link and anchor check**: 0 broken.
- **Headless Chrome** at 375, 768 and 1440 on all 13 pages (39 screenshots):
  - no horizontal overflow
  - nav doesn't wrap at 1440
  - no console errors
  - all controls ≥44 px
  - the WhatsApp button is never covered
  - the banner shows on every page
- **Interaction tests**: 13/13 pass, covering Reject persistence, form validation, the consent gate, XSS escaping, the menu and Escape, calculator UI values, the A+ maximum at 1440 and high-contrast colours.

## 6. Still open
- Every `[CLIENT TO CONFIRM]` item (LPC number, Fidelity Fund certificate, B-BBEE, Information Officer, staff, offices, mining and criminal work, retention periods, domain).
- A real form backend and mailing list.
- PDF copies of the certificates and the PAIA manual.
- Lighthouse runs and real-device, Firefox/Safari and screen-reader testing.
- Attorney review of the legal wording, including the unverified LRA, PIE and MPA statements in Insights.
