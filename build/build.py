#!/usr/bin/env python3
"""Generates every page from one header/footer so chrome is identical (fixes CR H1/H2, VL P2-1).
Run: python3 build/build.py  (from the redesign folder)."""
import json, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://phakulamattorneys.co.za/"   # [CLIENT TO CONFIRM] production domain
C = lambda t="CLIENT TO CONFIRM": f'<span class="confirm">[{t}]</span>'

def icon(name):
    paths = {
      "scale": '<path d="M12 3v18M5 21h14M6 7h12M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>',
      "shield": '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
      "doc": '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
      "users": '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.3 5 2.7 5 5.8"/>',
      "home": '<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
      "brief": '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M8 7V4h8v3M3 12h18"/>',
      "heart": '<path d="M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10z"/>',
      "calc": '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v6"/>',
      "pin": '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
      "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
      "mail": '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/>',
      "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
      "pick": '<path d="M14 4l6 6M4 20l9-9M11 6c3-2 7-2 9 0-2-.5-5 0-7 2"/>',
    }
    return f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{paths[name]}</svg>'

NAV = [("about.html","About"),("practice-areas.html","Practice areas"),("directory.html","Our people"),
       ("insights.html","Insights"),("careers.html","Careers"),("contact.html","Contact")]

LOGO = ('<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" focusable="false">'
        '<rect width="40" height="40" rx="6" fill="#0F2A44"/><path d="M11 29V11h7.5a5.5 5.5 0 0 1 0 11H11" '
        'fill="none" stroke="#D4B266" stroke-width="2.4"/><path d="M22 29l3.5-9 3.5 9" fill="none" stroke="#FAF8F3" stroke-width="2.2"/></svg>')

WA = ('<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>')

AC = ' aria-current="page"'
def header(cur):
    items = "".join(
        f'<li><a class="nav-link" href="{h}"{AC if h==cur else ""}>{t}</a></li>' for h,t in NAV)
    return f'''<a class="skip-link" href="#main">Skip to main content</a>
<div class="utility-bar on-dark">
  <div class="container">
    <div class="utility-links">
      <a href="tel:+27813637247">Tel&nbsp;081 363 7247</a>
      <a class="hide-sm" href="mailto:info@phakulamattorneys.co.za">info@phakulamattorneys.co.za</a>
      <span class="hide-sm">Mon&ndash;Fri 08:30&ndash;16:30</span>
    </div>
  </div>
</div>
<header class="site-header">
  <div class="container">
    <a class="brand" href="index.html" aria-label="Phakula M Attorneys, home">
      <img class="logo-lockup logo-default" src="assets/img/logo/logo-header.svg" width="452" height="56" alt="">
      <img class="logo-lockup logo-hc" src="assets/img/logo/logo-header-reversed.svg" width="452" height="56" alt="">
      <img class="logo-compact" src="assets/img/logo/logo-mark-small.svg" width="40" height="40" alt="">
      <span class="brand-text" aria-hidden="true">Phakula M Attorneys</span>
    </a>
    <button type="button" class="menu-toggle" id="menuToggle" aria-label="Open menu" aria-expanded="false" aria-controls="navMenu">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2"/></svg>
    </button>
    <nav aria-label="Main">
      <ul class="nav-menu" id="navMenu">
        {items}
        <li><a class="btn btn-primary" href="contact.html#book">Book a consultation</a></li>
      </ul>
    </nav>
  </div>
</header>'''

FOOTER = f'''<footer class="site-footer on-dark">
  <div class="container">
    <div class="grid">
      <div class="col-3">
        <h2 class="footer-heading"><img class="footer-logo" src="assets/img/logo/logo-header-reversed.svg" width="452" height="56" alt="Phakula M Attorneys"></h2>
        <p class="footer-tagline">Protecting you at every stage</p>
        <p>Attorneys regulated by the Legal Practice Council (Gauteng Provincial Office) under the Legal Practice Act 28 of 2014.</p>
        <p>LPC registration no. {C()}</p>
      </div>
      <div class="col-3">
        <h2 class="footer-heading">Practice areas</h2>
        <ul class="footer-list">
          <li><a href="practice-areas.html#family">Family law</a></li>
          <li><a href="practice-areas.html#estates">Wills and estates</a></li>
          <li><a href="practice-areas.html#litigation">Litigation and evictions</a></li>
          <li><a href="practice-areas.html#labour">Labour and CCMA</a></li>
          <li><a href="practice-areas.html#commercial">Commercial law</a></li>
        </ul>
      </div>
      <div class="col-3">
        <h2 class="footer-heading">Firm</h2>
        <ul class="footer-list">
          <li><a href="about.html">About the firm</a></li>
          <li><a href="directory.html">Our people</a></li>
          <li><a href="calculator.html">Legal calculators</a></li>
          <li><a href="compliance.html">Regulatory information and FICA</a></li>
          <li><a href="careers.html">Careers</a></li>
        </ul>
      </div>
      <div class="col-3">
        <h2 class="footer-heading">Contact</h2>
        <address>415 City Centre Building, Luttig Street<br>Roodepoort, Gauteng, 1724</address>
        <ul class="footer-list">
          <li><a href="tel:+27813637247">081 363 7247</a></li>
          <li><a href="mailto:info@phakulamattorneys.co.za">info@phakulamattorneys.co.za</a></li>
        </ul>
        <p>Mon&ndash;Fri 08:30&ndash;16:30</p>
      </div>
    </div>
    <div class="footer-legal">
      <ul class="footer-list">
        <li><a href="privacy-policy.html">Privacy policy (POPIA)</a></li>
        <li><a href="paia-manual.html">PAIA manual</a></li>
        <li><a href="cookie-policy.html">Cookie policy</a></li>
        <li><a href="legal-notice.html">Legal notice (ECTA s 43) and disclaimer</a></li>
        <li><a href="#cookieBanner" data-cookie-settings>Cookie settings</a></li>
      </ul>
      <p><strong>Banking fraud warning:</strong> we will never change our banking details by email. Always phone 081 363 7247 to confirm details before paying.</p>
      <p>Information on this website is general and is not legal advice. No attorney&ndash;client relationship exists until a written mandate is signed.</p>
      <p>&copy; <span data-year>2026</span> Phakula M Attorneys.</p>
    </div>
  </div>
</footer>
<section class="cookie-banner" id="cookieBanner" aria-label="Cookie notice" hidden>
  <div class="container">
    <p>We use no analytics, advertising or tracking cookies, only essential storage for your settings.<span class="hide-sm"> Optional cookies will only ever be used if you accept.</span> <a href="cookie-policy.html">Cookie policy</a></p>
    <div class="cookie-actions">
      <button type="button" class="btn btn-primary" id="cookieAccept">Accept</button>
      <button type="button" class="btn btn-outline" id="cookieReject">Reject</button>
    </div>
  </div>
</section>
<div class="a11y-dock" id="a11yDock">
  <div class="a11y-panel" id="a11yPanel" role="group" aria-label="Display settings" hidden>
    <button type="button" class="span-2" id="a11yContrast" aria-pressed="false">High contrast</button>
    <button type="button" id="a11yLarger" aria-label="Increase text size">A+</button>
    <button type="button" id="a11ySmaller" aria-label="Decrease text size">A&minus;</button>
    <button type="button" class="span-2" id="a11yReset">Reset</button>
  </div>
  <button type="button" class="a11y-toggle" id="a11yToggle" aria-expanded="false" aria-controls="a11yPanel" aria-label="Accessibility settings">
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false"><circle cx="12" cy="4.5" r="2" fill="currentColor"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5l-3 6M12 15l3 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
</div>
<a class="whatsapp-btn" href="https://wa.me/27813637247" target="_blank" rel="noopener noreferrer" aria-label="Chat to us on WhatsApp (opens in a new tab)">{WA}</a>'''

ORG = {"@context":"https://schema.org","@type":"LegalService","name":"Phakula M Attorneys","url":BASE,
  "logo":BASE+"assets/img/logo/logo-stacked.png","image":BASE+"assets/img/og-image.png","telephone":"+27813637247",
  "email":"info@phakulamattorneys.co.za","priceRange":"On request",
  "address":{"@type":"PostalAddress","streetAddress":"415 City Centre Building, Luttig Street","addressLocality":"Roodepoort",
  "addressRegion":"Gauteng","postalCode":"1724","addressCountry":"ZA"},
  "openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday"],"opens":"08:30","closes":"16:30"}],
  "areaServed":{"@type":"AdministrativeArea","name":"Gauteng"},
  "knowsAbout":["Family law","Deceased estates","Civil litigation","Labour law","Commercial law"]}

def page(fn, title, desc, body, extra_scripts="", schema=None):
    url = BASE + ("" if fn=="index.html" else fn)
    ld = json.dumps(schema or ORG, ensure_ascii=False)
    t = html.escape(title)
    d = html.escape(desc)
    return f'''<!DOCTYPE html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Phakula M Attorneys">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/img/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_ZA">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0F2A44">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/style.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
{header(fn)}
<main id="main" tabindex="-1">
{body}
</main>
{FOOTER}
{extra_scripts}<script src="assets/site.js"></script>
</body>
</html>
'''

def banner(eyebrow, h1, lead, crumb):
    return f'''<section class="page-banner on-dark">
  <div class="container">
    <p class="breadcrumbs"><a href="index.html">Home</a> / {crumb}</p>
    <p class="eyebrow">{eyebrow}</p>
    <h1>{h1}</h1>
    <p class="lead">{lead}</p>
  </div>
</section>'''

HERO_SVG = '''<svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Placeholder illustration of classical columns. Replace with a photograph of the office or court.">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16395C"/><stop offset="1" stop-color="#0F2A44"/></linearGradient></defs>
<rect width="800" height="1000" fill="url(#g)"/>
<path d="M120 300 400 140 680 300z" fill="none" stroke="#D4B266" stroke-width="6"/>
<rect x="110" y="300" width="580" height="24" fill="#D4B266" opacity=".85"/>
<g fill="#FAF8F3" opacity=".14"><rect x="150" y="340" width="70" height="500"/><rect x="290" y="340" width="70" height="500"/><rect x="440" y="340" width="70" height="500"/><rect x="580" y="340" width="70" height="500"/></g>
<rect x="90" y="850" width="620" height="22" fill="#D4B266" opacity=".85"/><rect x="60" y="880" width="680" height="22" fill="#D4B266" opacity=".55"/>
</svg>'''

def inc(n): return open(os.path.join(ROOT,"build","pages",n),encoding="utf-8").read()

PAGES = json.load(open(os.path.join(ROOT,"build","pages.json"),encoding="utf-8"))
for p in PAGES:
    body = inc(p["src"]).replace("{{CONFIRM}}", C()).replace("{{HERO_SVG}}", HERO_SVG)
    for k in ["scale","shield","doc","users","home","brief","heart","calc","pin","phone","mail","clock","globe","pick"]:
        body = body.replace("{{icon:%s}}"%k, icon(k))
    if p.get("banner"):
        b = p["banner"]
        body = banner(b[0], b[1], b[2], b[3]) + "\n" + body
    extra = '<script src="assets/calc.js"></script>\n' if p["file"]=="calculator.html" else ""
    schema = ORG if p["file"] in ("index.html","contact.html","about.html") else {"@context":"https://schema.org","@type":"WebPage","name":p["title"],"url":BASE+p["file"],"isPartOf":{"@type":"WebSite","name":"Phakula M Attorneys","url":BASE},"publisher":{"@type":"LegalService","name":"Phakula M Attorneys","url":BASE}}
    if p.get("schema")=="articles":
        schema = {"@context":"https://schema.org","@graph":[{"@type":"Article","headline":h,"author":{"@type":"Person","name":a},"datePublished":d,"publisher":{"@type":"LegalService","name":"Phakula M Attorneys","url":BASE}} for h,a,d in p["articles"]]}
    out = page(p["file"],p["title"],p["desc"],body,extra,schema)
    head, rest = out.split("</head>",1)
    rest = rest.replace("081 363 7247","081&nbsp;363&nbsp;7247")
    open(os.path.join(ROOT,p["file"]),"w",encoding="utf-8").write(head+"</head>"+rest)
    continue
    open(os.path.join(ROOT,p["file"]),"w",encoding="utf-8").write(page(p["file"],p["title"],p["desc"],body,extra,schema))

urls = "".join(f"  <url><loc>{BASE}{'' if p['file']=='index.html' else p['file']}</loc><lastmod>2026-10-16</lastmod></url>\n" for p in PAGES)
open(os.path.join(ROOT,"sitemap.xml"),"w").write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
open(os.path.join(ROOT,"robots.txt"),"w").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n")
print("built", len(PAGES), "pages")
