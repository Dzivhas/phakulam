const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const DIR = '/workspace/law/redesign', OUT = '/workspace/law/redesign_qa';
const pages = fs.readdirSync(DIR).filter(f => f.endsWith('.html'));
const widths = [320, 375, 768, 1440];
const res = { overflow: [], console: [], links: [], navWrap: [], tap: [], checks: [] };
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  // link check (static)
  for (const f of pages) {
    const html = fs.readFileSync(path.join(DIR, f), 'utf8');
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const u = m[1];
      if (/^(https?:|mailto:|tel:)/.test(u)) continue;
      const [file, hash] = u.split('#');
      const target = file ? path.join(DIR, file) : path.join(DIR, f);
      if (!fs.existsSync(target)) { res.links.push(`${f}: missing ${u}`); continue; }
      if (hash && target.endsWith('.html')) {
        const t = fs.readFileSync(target, 'utf8');
        if (!t.includes(`id="${hash}"`)) res.links.push(`${f}: missing anchor ${u}`);
      }
    }
  }
  for (const f of pages) for (const w of widths) {
    const p = await b.newPage();
    p.on('console', m => { if (['error', 'warning'].includes(m.type())) res.console.push(`${f}@${w}: ${m.text()}`); });
    p.on('pageerror', e => res.console.push(`${f}@${w}: ${e.message}`));
    p.on('requestfailed', r => res.console.push(`${f}@${w}: failed ${r.url()}`));
    await p.setViewport({ width: w, height: w === 375 ? 800 : 900 });
    await p.goto('file://' + path.join(DIR, f), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    const m = await p.evaluate(() => {
      const de = document.documentElement, vw = de.clientWidth;
      const over = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > vw + 1 || r.left < -1) && !e.closest('.skip-link,.visually-hidden,.table-wrap') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 5).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right));
      const links = [...document.querySelectorAll('.nav-menu .nav-link, .brand-name')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect().height);
      const small = [...document.querySelectorAll('a.btn, button, .control, .nav-link')].filter(e => e.offsetParent).filter(e => { const r = e.getBoundingClientRect(); return r.height < 44; }).map(e => (e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().height));
      const wa = document.querySelector('.whatsapp-btn').getBoundingClientRect();
      const top = document.elementFromPoint(wa.x + wa.width / 2, wa.y + wa.height / 2);
      const R = s => { const e = document.querySelector(s); if (!e || e.hidden || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const r = e.getBoundingClientRect(); return r.width ? r : null; };
      const hit = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const fx = { wa: R('.whatsapp-btn'), dock: R('#a11yToggle'), banner: R('#cookieBanner') };
      const overlaps = [['wa','dock'],['wa','banner'],['dock','banner']].filter(([a,b]) => hit(fx[a], fx[b])).map(x => x.join('/'));
      const offscreen = ['wa','dock'].filter(k => fx[k] && (fx[k].right > vw || fx[k].bottom > innerHeight));
      const tg = document.getElementById('menuToggle'), tr = tg.getBoundingClientRect(), cont = tg.parentElement.getBoundingClientRect(), br = document.querySelector('.brand').getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(tg.parentElement).paddingRight);
      const align = tr.width ? { toggleGap: Math.round(cont.right - pad - tr.right), brandGap: Math.round(br.left - cont.left - parseFloat(getComputedStyle(tg.parentElement).paddingLeft)) } : { brandGap: Math.round(br.left - cont.left - pad) };
      return { overlaps, offscreen, align, sw: de.scrollWidth, vw, over, maxLink: Math.max(0, ...links), small, waTop: !!(top && top.closest('.whatsapp-btn')), banner: !document.getElementById('cookieBanner').hidden, main: !!document.querySelector('main#main'), skip: !!document.querySelector('.skip-link'), h1: document.querySelectorAll('h1').length };
    });
    if (m.sw > m.vw || m.over.length) res.overflow.push(`${f}@${w}: scrollWidth ${m.sw}/${m.vw} ${m.over.join(' | ')}`);
    if (w === 1440 && m.maxLink > 50) res.navWrap.push(`${f}: nav item height ${m.maxLink}`);
    if (m.small.length) res.tap.push(`${f}@${w}: ${m.small.join(', ')}`);
    if (m.overlaps.length || m.offscreen.length) res.checks.push(`FAIL ${f}@${w}: fixed overlap ${m.overlaps} offscreen ${m.offscreen}`);
    if ((m.align.toggleGap !== undefined && Math.abs(m.align.toggleGap) > 1) || Math.abs(m.align.brandGap) > 1) res.checks.push(`FAIL ${f}@${w}: header align ${JSON.stringify(m.align)}`);
    if (!m.waTop) res.checks.push(`FAIL ${f}@${w}: WhatsApp covered`);
    if (!m.banner) res.checks.push(`FAIL ${f}@${w}: banner not shown on first visit`);
    if (!m.main || !m.skip || m.h1 !== 1) res.checks.push(`FAIL ${f}@${w}: main/skip/h1 ${JSON.stringify(m)}`);
    await p.screenshot({ path: `${OUT}/shots/${f.replace('.html', '')}-${w}.png`, fullPage: true });
    await p.close();
  }
  // interactive
  const p = await b.newPage(); await p.setViewport({ width: 375, height: 800 });
  const ok = (c, msg) => res.checks.push((c ? 'PASS ' : 'FAIL ') + msg);
  await p.goto('file://' + DIR + '/contact.html');
  await p.click('#cookieReject');
  await p.reload(); ok(await p.$eval('#cookieBanner', e => e.hidden), 'Reject persists, banner hidden after reload');
  await p.evaluate(() => document.querySelector('#contactForm button[type=submit]').click());
  ok(await p.$eval('#cConsent-error', e => e.textContent.length > 0), 'Empty contact form shows consent error');
  ok(await p.$eval('#cName', e => e.getAttribute('aria-invalid') === 'true'), 'Empty name flagged aria-invalid');
  await p.type('#cName', '<img src=x onerror=alert(1)>'); await p.type('#cPhone', '081 555 1234'); await p.type('#cEmail', 'a@b.co');
  await p.select('#cType', 'Family law'); await p.type('#cMessage', 'Test'); 
  await p.evaluate(() => document.querySelector('#contactForm button[type=submit]').click());
  ok(await p.$eval('#contactForm [role=status]', e => !!e.querySelector('a[href^="mailto:"]') === false), 'Without consent: no mailto produced');
  await p.click('#cConsent');
  await p.evaluate(() => document.querySelector('#contactForm button[type=submit]').click());
  ok(await p.$eval('#contactForm [role=status]', e => !!e.querySelector('a[href^="mailto:"]') && !e.querySelector('img')), 'Valid form -> demo mailto, HTML not injected');
  await p.screenshot({ path: OUT + '/shots/state-contact-submitted-375.png', fullPage: false });
  await p.goto('file://' + DIR + '/index.html');
  await p.click('#a11yToggle');
  const pov = await p.evaluate(() => { const a = document.getElementById('a11yPanel').getBoundingClientRect(), t = document.getElementById('a11yToggle').getBoundingClientRect(), w = document.querySelector('.whatsapp-btn').getBoundingClientRect(); const hit = (x, y) => x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom; return { ok: !hit(a, w) && !hit(t, w) && a.top >= 0 && a.left >= 0, sizes: [...document.querySelectorAll('#a11yPanel button')].map(b => Math.round(b.getBoundingClientRect().height)) }; });
  ok(pov.ok && pov.sizes.every(h => h >= 44), 'A11y panel open at 375: no overlap with WhatsApp, buttons >=44px ' + pov.sizes);
  await p.keyboard.press('Escape'); ok(await p.$eval('#a11yPanel', e => e.hidden), 'Escape closes a11y panel');
  await p.click('#menuToggle'); ok(await p.$eval('#navMenu', e => e.classList.contains('open')), 'Mobile menu opens');
  await p.screenshot({ path: OUT + '/shots/state-menu-open-375.png' });
  await p.keyboard.press('Escape'); ok(await p.$eval('#menuToggle', e => e.getAttribute('aria-expanded') === 'false'), 'Escape closes menu');
  await p.type('#topicQuery', '<b>divorce</b>'); await p.evaluate(() => document.querySelector('#topicForm button').click());
  ok(await p.$eval('#topicResult', e => !e.querySelector('b') && e.textContent.includes('Family law')), 'Topic finder escaped and matched');
  await p.goto('file://' + DIR + '/calculator.html');
  await p.type('#eAssets', '5000'); await p.evaluate(() => document.querySelector('#estateForm button').click());
  ok((await p.$eval('#estateResult', e => e.textContent)).includes('350,00'), 'UI estate R5,000 -> R350 minimum');
  await p.type('#iPrincipal', '100000'); await p.$eval('#iFrom', e => { e.value = '2026-03-01'; }); await p.$eval('#iTo', e => { e.value = '2041-03-01'; });
  await p.evaluate(() => document.querySelector('#interestForm button').click());
  ok((await p.$eval('#interestResult', e => e.textContent)).includes('in duplum'), 'UI interest 15y shows in duplum cap');
  ok(await p.$eval('#iRate', e => e.value === '10.25'), 'Interest default 10.25');
  await p.screenshot({ path: OUT + '/shots/state-calculator-375.png', fullPage: true });
  // A+ x3 at 1440 and contrast mode
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto('file://' + DIR + '/index.html');
  await p.click('#a11yToggle'); for (let i = 0; i < 4; i++) await p.click('#a11yLarger');
  const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, Math.max(...[...document.querySelectorAll('.nav-link')].map(e => e.offsetParent ? e.getBoundingClientRect().height : 0))]);
  ok(sw[0] <= sw[1], `A+ max at 1440: no horizontal overflow (${sw[0]}/${sw[1]}), nav link h=${sw[2]}`);
  await p.screenshot({ path: OUT + '/shots/state-fontplus-1440.png' });
  await p.click('#a11yReset'); await p.click('#a11yContrast'); await p.reload(); ok(await p.evaluate(() => document.body.classList.contains('high-contrast')), 'Contrast setting persists across reload');
  await p.screenshot({ path: OUT + '/shots/state-highcontrast-1440.png' });
  const hc = await p.evaluate(() => getComputedStyle(document.querySelector('h1')).color + ' / ' + getComputedStyle(document.querySelector('.nav-link')).color);
  ok(hc.includes('255, 255, 255'), 'High contrast: brand/h1 white ' + hc);

  // A+ max at six widths on every page
  for (const w of [320, 375, 768, 1024, 1280, 1440]) {
    const q = await b.newPage(); await q.setViewport({ width: w, height: 800 });
    await q.goto('file://' + DIR + '/index.html'); await q.evaluate(() => localStorage.setItem('pm_a11y', JSON.stringify({ contrast: false, scale: 1.3 })));
    const bad = [];
    for (const f of pages) { await q.goto('file://' + DIR + '/' + f); const m = await q.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]); if (m[0] > m[1]) bad.push(f + ' ' + m); }
    ok(!bad.length, `A+ max (130%) no overflow at ${w}: ${bad.join('; ') || 'all 13 pages'}`);
    await q.evaluate(() => localStorage.removeItem('pm_a11y')); await q.close();
  }
  // high contrast logo + header at 320
  for (const w of [320, 1440]) {
    const q = await b.newPage(); await q.setViewport({ width: w, height: 800 });
    await q.goto('file://' + DIR + '/index.html'); await q.evaluate(() => localStorage.setItem('pm_a11y', JSON.stringify({ contrast: true, scale: 1 }))); await q.reload();
    const r = await q.evaluate(() => { const vis = s => { const e = document.querySelector(s); return e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; }; const t = document.getElementById('menuToggle').getBoundingClientRect(); const i = document.querySelector('.logo-default').getBoundingClientRect(); return { def: vis('.logo-default'), hc: vis('.logo-hc'), compact: vis('.logo-compact'), text: vis('.brand-text'), textColor: getComputedStyle(document.querySelector('.brand-text')).color, toggle: [Math.round(t.width), Math.round(t.height)] }; });
    ok(w === 1440 ? (r.hc && !r.def) : (r.compact && r.text && r.textColor.includes('255, 255, 255')), `High contrast logo at ${w}: ${JSON.stringify(r)}`);
    if (w === 320) { ok(r.toggle[0] >= 44 && r.toggle[1] >= 44, 'Burger >=44px at 320 ' + r.toggle); }
    await q.screenshot({ path: OUT + `/shots/state-hc-header-${w}.png` });
    await q.evaluate(() => localStorage.clear()); await q.close();
  }
  // logo ratio at 480-1440
  for (const w of [480, 768]) { const q = await b.newPage(); await q.setViewport({ width: w, height: 800 }); await q.goto('file://' + DIR + '/index.html'); const r = await q.$eval('.logo-default', e => e.getBoundingClientRect().width / e.getBoundingClientRect().height); ok(Math.abs(r - 452.3 / 56) < 0.1, `Logo aspect undistorted at ${w}: ${r.toFixed(2)}`); await q.close(); }
  // menu open: fixed controls hidden, focus trap, outside click
  for (const w of [320, 375]) {
    const q = await b.newPage(); await q.setViewport({ width: w, height: 568 });
    await q.goto('file://' + DIR + '/index.html');
    await q.click('#menuToggle');
    const st = await q.evaluate(() => ({ dock: getComputedStyle(document.getElementById('a11yDock')).visibility, wa: getComputedStyle(document.querySelector('.whatsapp-btn')).visibility, cb: getComputedStyle(document.getElementById('cookieBanner')).visibility, focus: document.activeElement.textContent.trim() }));
    ok(st.dock === 'hidden' && st.wa === 'hidden' && st.cb === 'hidden', `Menu open at ${w}: dock/WhatsApp hidden ${JSON.stringify(st)}`);
    ok(st.focus === 'About', `Menu open moves focus to first link (${st.focus})`);
    let escaped = false; for (let i = 0; i < 20; i++) { await q.keyboard.press('Tab'); const inside = await q.evaluate(() => document.getElementById('navMenu').contains(document.activeElement) || document.activeElement.id === 'menuToggle'); if (!inside) escaped = true; }
    for (let i = 0; i < 9; i++) { await q.keyboard.down('Shift'); await q.keyboard.press('Tab'); await q.keyboard.up('Shift'); const inside = await q.evaluate(() => document.getElementById('navMenu').contains(document.activeElement) || document.activeElement.id === 'menuToggle'); if (!inside) escaped = true; }
    ok(!escaped, `Focus trap holds at ${w} (Tab x20, Shift+Tab x9)`);
    if (w === 375) await q.screenshot({ path: OUT + '/shots/state-menu-open-375-r4.png' });
    await q.evaluate(() => document.querySelector('main h1').click());
    ok(await q.$eval('#menuToggle', e => e.getAttribute('aria-expanded') === 'false'), `Outside click closes menu at ${w}`);
    ok(await q.evaluate(() => getComputedStyle(document.getElementById('a11yDock')).visibility === 'visible'), 'Dock visible again after close');
    await q.close();
  }
  // a11y panel outside click; Reject keeps prefs
  { const q = await b.newPage(); await q.setViewport({ width: 375, height: 800 }); await q.goto('file://' + DIR + '/index.html'); await q.evaluate(() => localStorage.clear()); await q.reload();
    await q.click('#a11yToggle'); await q.click('#a11yLarger'); await q.mouse.click(30, 400);
    ok(await q.$eval('#a11yPanel', e => e.hidden), 'A11y panel closes on outside click');
    await q.click('#cookieReject'); await q.reload();
    ok(await q.evaluate(() => JSON.parse(localStorage.getItem('pm_a11y') || '{}').scale === 1.1), 'Reject keeps text-size preference (localStorage)');
    const bh = await q.$eval('#cookieBanner', e => { e.hidden = false; return e.getBoundingClientRect().height; });
    ok(bh <= 150, 'Compact cookie banner at 375: ' + Math.round(bh) + 'px');
    await q.evaluate(() => localStorage.clear()); await q.close(); }
  await b.close();
  fs.writeFileSync(OUT + '/qa_results.json', JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res, null, 1));
})();
