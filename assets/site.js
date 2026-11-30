/* Phakula M Attorneys - site behaviour. No inline handlers; all output via textContent. */
(function () {
  'use strict';

  var CONSENT_KEY = 'pm_cookie_choice';
  var PREFS_KEY = 'pm_a11y';

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $all(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function store() {
    try {
      var k = '__t';
      window.localStorage.setItem(k, k);
      window.localStorage.removeItem(k);
      return window.localStorage;
    } catch {
      return null;
    }
  }

  var ls = store();

  function getChoice() {
    return ls ? ls.getItem(CONSENT_KEY) : null;
  }

  /* ---------- Mobile menu: focus contained, Escape / outside click close ---------- */
  function initMenu() {
    var btn = $('#menuToggle');
    var menu = $('#navMenu');
    if (!btn || !menu) {
      return;
    }
    function isOpen() {
      return btn.getAttribute('aria-expanded') === 'true';
    }
    function setOpen(open) {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
    }
    function focusables() {
      return $all('a, button', menu).filter(function (el) { return el.offsetParent !== null; });
    }
    btn.addEventListener('click', function () {
      var open = !isOpen();
      setOpen(open);
      if (open) {
        var f = focusables();
        if (f.length) {
          f[0].focus();
        }
      }
    });
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) {
        return;
      }
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault();
        setOpen(false);
        btn.focus();
        return;
      }
      if (e.key === 'Tab') {
        var f = focusables();
        var first = f[0];
        var last = f[f.length - 1];
        var active = document.activeElement;
        if (e.shiftKey && (active === first || active === btn)) {
          e.preventDefault();
          (active === btn ? last : btn).focus();
        } else if (!e.shiftKey && (active === last || active === btn)) {
          e.preventDefault();
          (active === btn ? first : btn).focus();
        } else if (!menu.contains(active) && active !== btn) {
          e.preventDefault();
          btn.focus();
        }
      }
    });
    document.addEventListener('click', function (e) {
      if (isOpen() && !menu.contains(e.target) && !btn.contains(e.target)) {
        setOpen(false);
      }
    });
    window.addEventListener('resize', function () {
      if (isOpen() && window.getComputedStyle(btn).display === 'none') {
        setOpen(false);
      }
    });
    $all('a', menu).forEach(function (a) {
      a.addEventListener('click', function () {
        setOpen(false);
      });
    });
  }

  /* ---------- Accessibility tools ---------- */
  function initA11y() {
    var prefs = { contrast: false, scale: 1 };
    var ss = null;
    try {
      ss = window.sessionStorage;
    } catch { /* storage blocked */ }
    try {
      var saved = (ls && ls.getItem(PREFS_KEY)) || (ss && ss.getItem(PREFS_KEY));
      if (saved) {
        prefs = Object.assign(prefs, JSON.parse(saved));
      }
    } catch { /* ignore corrupt prefs */ }

    var contrastBtn = $('#a11yContrast');
    function apply() {
      document.body.classList.toggle('high-contrast', !!prefs.contrast);
      document.documentElement.style.setProperty('--font-scale', String(prefs.scale));
      if (contrastBtn) {
        contrastBtn.setAttribute('aria-pressed', String(!!prefs.contrast));
      }
      var data = JSON.stringify(prefs);
      // Functional setting requested by the user: stored regardless of the cookie choice (see cookie policy).
      if (ls) {
        ls.setItem(PREFS_KEY, data);
      } else if (ss) {
        ss.setItem(PREFS_KEY, data);
      }
    }
    var map = {
      a11yContrast: function () { prefs.contrast = !prefs.contrast; },
      a11yLarger: function () { prefs.scale = Math.min(1.3, Math.round((prefs.scale + 0.1) * 10) / 10); },
      a11ySmaller: function () { prefs.scale = Math.max(0.9, Math.round((prefs.scale - 0.1) * 10) / 10); },
      a11yReset: function () { prefs = { contrast: false, scale: 1 }; if (ls) { ls.removeItem(PREFS_KEY); } if (ss) { ss.removeItem(PREFS_KEY); } }
    };
    Object.keys(map).forEach(function (id) {
      var b = document.getElementById(id);
      if (b) {
        b.addEventListener('click', function () { map[id](); apply(); });
      }
    });
    apply();

    var toggle = $('#a11yToggle');
    var panel = $('#a11yPanel');
    if (toggle && panel) {
      var setOpen = function (open) {
        toggle.setAttribute('aria-expanded', String(open));
        panel.hidden = !open;
      };
      toggle.addEventListener('click', function () {
        var open = toggle.getAttribute('aria-expanded') !== 'true';
        setOpen(open);
        if (open) {
          panel.querySelector('button').focus();
        }
      });
      var dock = $('#a11yDock');
      // Capture phase: the panel sits on top, so it closes first and marks the event handled.
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          e.preventDefault();
          setOpen(false);
          toggle.focus();
        }
      }, true);
      document.addEventListener('click', function (e) {
        if (toggle.getAttribute('aria-expanded') === 'true' && !dock.contains(e.target)) {
          setOpen(false);
        }
      });
      dock.addEventListener('focusout', function (e) {
        if (e.relatedTarget && !dock.contains(e.relatedTarget)) {
          setOpen(false);
        }
      });
    }
  }

  /* Keep fixed controls above the cookie banner while it is visible */
  function initDockOffset() {
    var banner = $('#cookieBanner');
    var root = document.documentElement;
    if (!banner) {
      return;
    }
    function update() {
      root.style.setProperty('--dock-base', (banner.hidden ? 0 : banner.offsetHeight) + 'px');
    }
    update();
    if (window.ResizeObserver) {
      new window.ResizeObserver(update).observe(banner);
    }
    new window.MutationObserver(update).observe(banner, { attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', update);
  }

  /* ---------- Cookie / storage notice (Accept / Reject, no consent by browsing) ---------- */
  function initCookies() {
    var banner = $('#cookieBanner');
    if (!banner) {
      return;
    }
    function show() {
      banner.hidden = false;
    }
    function choose(value) {
      if (ls) {
        ls.setItem(CONSENT_KEY, value);
      }
      banner.hidden = true;
    }
    if (!getChoice()) {
      show();
    }
    $('#cookieAccept').addEventListener('click', function () { choose('accepted'); });
    $('#cookieReject').addEventListener('click', function () { choose('rejected'); });
    $all('[data-cookie-settings]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        show();
        $('#cookieAccept').focus();
      });
    });
  }

  /* ---------- Forms: validation + clearly-labelled demo handler (mailto hand-off) ---------- */
  var FIRM_EMAIL = 'info@phakulamattorneys.co.za';

  function fieldLabel(el) {
    var l = el.id ? document.querySelector('label[for="' + el.id + '"]') : null;
    return l ? l.textContent.replace('*', '').trim() : el.name;
  }

  function validate(form) {
    var ok = true;
    var first = null;
    $all('input, select, textarea', form).forEach(function (el) {
      if (!el.name || el.type === 'submit') {
        return;
      }
      var msgEl = document.getElementById(el.id + '-error');
      var msg = '';
      if (el.type === 'checkbox' && el.required && !el.checked) {
        msg = 'Please tick this box to continue.';
      } else if (el.type !== 'checkbox' && el.required && !el.value.trim()) {
        msg = 'Please enter ' + fieldLabel(el).toLowerCase() + '.';
      } else if (el.type === 'email' && el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim())) {
        msg = 'Please enter a valid email address.';
      } else if (el.type === 'tel' && el.value && !/^[+0-9 ()-]{9,20}$/.test(el.value.trim())) {
        msg = 'Please enter a valid phone number.';
      }
      if (msgEl) {
        msgEl.textContent = msg;
      }
      if (msg) {
        el.setAttribute('aria-invalid', 'true');
        ok = false;
        first = first || el;
      } else {
        el.removeAttribute('aria-invalid');
      }
    });
    if (first) {
      first.focus();
    }
    return ok;
  }

  function initForms() {
    $all('form[data-demo-form]').forEach(function (form) {
      form.setAttribute('novalidate', '');
      var status = $('[role="status"]', form);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        status.className = 'status';
        status.textContent = '';
        if (!validate(form)) {
          status.classList.add('bad');
          status.textContent = 'Please correct the highlighted fields.';
          return;
        }
        var lines = [];
        $all('input, select, textarea', form).forEach(function (el) {
          if (!el.name || el.type === 'submit' || (el.type === 'radio' && !el.checked)) {
            return;
          }
          var v = el.type === 'checkbox' ? (el.checked ? 'Yes' : 'No') : el.value.trim();
          lines.push(fieldLabel(el) + ': ' + v);
        });
        var subject = form.getAttribute('data-subject') || 'Website enquiry';
        var href = 'mailto:' + FIRM_EMAIL + '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(lines.join('\n'));
        status.classList.add('ok');
        var p = document.createElement('p');
        p.textContent = 'Demo mode: nothing has been sent from this website yet. ' +
          'Your details were checked and are ready to send by email.';
        var a = document.createElement('a');
        a.href = href;
        a.className = 'btn btn-primary';
        a.textContent = 'Open in your email app';
        var p2 = document.createElement('p');
        p2.className = 'small';
        p2.textContent = 'Or call 081 363 7247 during office hours.';
        status.replaceChildren(p, a, p2);
        a.focus();
      });
    });
  }

  /* ---------- Topic finder (replaces the fake "AI precedent" engine) ---------- */
  function initTopicFinder() {
    var form = $('#topicForm');
    if (!form) {
      return;
    }
    var out = $('#topicResult');
    var topics = [
      { k: ['divorce', 'maintenance', 'custody', 'child', 'accrual', 'parenting', 'domestic', 'marriage'], t: 'Family law', h: 'practice-areas.html#family' },
      { k: ['will', 'estate', 'executor', 'deceased', 'inherit', 'master'], t: 'Wills and deceased estates', h: 'practice-areas.html#estates' },
      { k: ['evict', 'pie', 'tenant', 'occupier', 'debt', 'contract', 'summons', 'claim', 'court'], t: 'Civil litigation and evictions', h: 'practice-areas.html#litigation' },
      { k: ['dismiss', 'ccma', 'labour', 'employ', 'retrench', 'disciplinary', 'work'], t: 'Labour and CCMA', h: 'practice-areas.html#labour' },
      { k: ['company', 'shareholder', 'moi', 'director', 'business', 'commercial', 'agreement'], t: 'Commercial and company law', h: 'practice-areas.html#commercial' },
      { k: ['interest', 'fee', 'calculat', 'tariff'], t: 'Legal calculators', h: 'calculator.html' }
    ];
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = $('#topicQuery').value.trim().toLowerCase();
      out.replaceChildren();
      var p = document.createElement('p');
      if (!q) {
        p.textContent = 'Type a few words about your matter, for example "divorce" or "eviction".';
        out.append(p);
        $('#topicQuery').focus();
        return;
      }
      var hits = topics.filter(function (t) {
        return t.k.some(function (k) { return q.indexOf(k) !== -1; });
      });
      if (!hits.length) {
        p.textContent = 'We could not match that to a topic. Please contact us and we will tell you whether we can help.';
        var c = document.createElement('a');
        c.href = 'contact.html';
        c.textContent = 'Contact us';
        out.append(p, c);
        return;
      }
      p.textContent = 'Related topics (general information, not legal advice):';
      var ul = document.createElement('ul');
      hits.forEach(function (h) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = h.h;
        a.textContent = h.t;
        li.append(a);
        ul.append(li);
      });
      out.append(p, ul);
    });
  }

  /* ---------- Directory filter with live count ---------- */
  function initDirectory() {
    var grid = $('#peopleGrid');
    if (!grid) {
      return;
    }
    var selects = $all('[data-filter]');
    var count = $('#peopleCount');
    function run() {
      var cards = $all('[data-person]', grid);
      var shown = 0;
      cards.forEach(function (card) {
        var match = selects.every(function (s) {
          var v = s.value;
          if (v === 'all') {
            return true;
          }
          var vals = (card.getAttribute('data-' + s.getAttribute('data-filter')) || '').split(' ');
          return vals.indexOf(v) !== -1;
        });
        card.hidden = !match;
        if (match) {
          shown += 1;
        }
      });
      count.textContent = shown ? 'Showing ' + shown + ' of ' + cards.length + ' people' :
        'No-one matches these filters. Try another option or contact us.';
    }
    selects.forEach(function (s) { s.addEventListener('change', run); });
    run();
  }

  /* ---------- vCard ---------- */
  function initVcards() {
    $all('[data-vcard]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-vcard');
        var role = btn.getAttribute('data-role') || '';
        var vcf = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + name, 'ORG:Phakula M Attorneys', 'TITLE:' + role,
          'TEL;TYPE=WORK:+27813637247', 'EMAIL;TYPE=WORK:' + FIRM_EMAIL,
          'ADR;TYPE=WORK:;;415 City Centre Building, Luttig Street;Roodepoort;Gauteng;1724;South Africa', 'END:VCARD'].join('\r\n');
        var url = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard' }));
        var a = document.createElement('a');
        a.href = url;
        a.download = name.replace(/[^a-z0-9]+/gi, '_') + '.vcf';
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    });
  }

  /* ---------- Calculators ---------- */
  function row(dl, label, value, cls) {
    var dt = document.createElement('dt');
    var dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    if (cls) {
      dt.className = cls;
      dd.className = cls;
    }
    dl.append(dt, dd);
  }

  function showError(out, msg) {
    var p = document.createElement('p');
    p.className = 'error-msg';
    p.textContent = msg;
    out.replaceChildren(p);
  }

  function initCalculators() {
    var C = window.PMCalc;
    if (!C) {
      return;
    }
    var f = C.formatZAR;
    var estate = $('#estateForm');
    if (estate) {
      estate.addEventListener('submit', function (e) {
        e.preventDefault();
        var out = $('#estateResult');
        try {
          var r = C.executorFee($('#eAssets').value, $('#eIncome').value, $('#eVat').checked);
          var dl = document.createElement('dl');
          row(dl, 'Assets component (3.5%)', f(r.assetFee));
          row(dl, 'Income component (6%)', f(r.incomeFee));
          row(dl, 'Fee before VAT' + (r.minimumApplied ? ' (R350 minimum applied)' : ''), f(r.fee));
          row(dl, 'VAT (15%)', $('#eVat').checked ? f(r.vat) : 'Not added');
          row(dl, 'Estimated maximum fee', f(r.total), 'total');
          out.replaceChildren(dl);
        } catch (err) {
          showError(out, err.message);
        }
      });
    }
    var intr = $('#interestForm');
    if (intr) {
      var from = $('#iFrom');
      var to = $('#iTo');
      if (!to.value) {
        to.value = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg' }).format(new Date());
      }
      intr.addEventListener('submit', function (e) {
        e.preventDefault();
        var out = $('#interestResult');
        try {
          var days = C.daysBetween(from.value, to.value);
          var r = C.interest($('#iPrincipal').value, $('#iRate').value, days, $('#iPrior').value);
          var dl = document.createElement('dl');
          row(dl, 'Capital', f(r.principal));
          row(dl, 'Period', days + ' days');
          if (r.prior) {
            row(dl, 'Arrear interest already accrued', f(r.prior));
          }
          row(dl, 'Interest for period', f(r.interest) + (r.inDuplumApplied ? ' (in duplum cap applied)' : ''));
          row(dl, 'Estimated total (capital + all interest)', f(r.total), 'total');
          var note = document.createElement('p');
          note.className = 'small';
          note.textContent = 'One rate (' + r.rate + '% a year) has been applied to the whole period. ' +
            'If the prescribed rate changed during this period, calculate each period at its own Gazette rate.';
          var nodes = [dl, note];
          if (days > C.LONG_PERIOD_DAYS) {
            var lw = document.createElement('p');
            lw.className = 'small';
            lw.textContent = 'Note: this period is longer than 30 years. Please check the dates you entered.';
            nodes.push(lw);
          }
          if (from.value < C.PRESCRIBED_RATE.from) {
            var w = document.createElement('p');
            w.className = 'small';
            w.textContent = 'Note: part of this period is before ' + C.PRESCRIBED_RATE.from +
              '. A different prescribed rate may have applied then; check the Government Gazette.';
            nodes.push(w);
          }
          out.replaceChildren.apply(out, nodes);
        } catch (err) {
          showError(out, err.message);
        }
      });
    }
  }

  function initYear() {
    $all('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initA11y();
    initCookies();
    initDockOffset();
    initForms();
    initTopicFinder();
    initDirectory();
    initVcards();
    initCalculators();
    initYear();
  });
}());
