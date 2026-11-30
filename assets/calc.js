/* Phakula M Attorneys - calculator maths (pure functions; unit-tested in tests/calc.test.js).
   General information only - not legal advice. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PMCalc = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Prescribed rate of interest (Prescribed Rate of Interest Act 55 of 1975, s 1(2)).
     10.25% p.a. from 1 March 2026: GN 3887 of 2026, GG 54520.
     Add later Gazette notices here before changing the default. */
  var PRESCRIBED_RATE = { rate: 10.25, from: '2026-03-01', source: 'GN 3887 of 2026 (GG 54520)' };

  var EXECUTOR_ASSET_RATE = 0.035; // reg 8(1) GN R473 of 1972 - maximum, unless the will fixes remuneration
  var EXECUTOR_INCOME_RATE = 0.06;
  var EXECUTOR_MINIMUM = 350;
  var VAT_RATE = 0.15;

  /* Sanity limits. Inputs above these are almost certainly typing errors and would
     otherwise print in scientific notation (e.g. R1e+300). */
  var MAX_AMOUNT = 10000000000; // R10 billion
  var MIN_YEAR = 1900;
  var MAX_YEAR = 2100;
  var LONG_PERIOD_DAYS = 30 * 365; // the page warns when a period is longer than about 30 years

  function checkAmount(n, label) {
    if (n > MAX_AMOUNT) {
      throw new RangeError(label + ' must be R10 billion or less. Please check the amount.');
    }
  }

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function toNumber(v) {
    if (typeof v === 'number') {
      return v;
    }
    var s = String(v == null ? '' : v).replace(/[\s,R]/g, '');
    if (s === '') {
      return NaN;
    }
    return Number(s);
  }

  function executorFee(assets, income, vatVendor) {
    var a = toNumber(assets);
    var i = income === '' || income == null ? 0 : toNumber(income);
    if (!isFinite(a) || a < 0) {
      throw new RangeError('Gross asset value must be zero or more.');
    }
    if (!isFinite(i) || i < 0) {
      throw new RangeError('Income collected must be zero or more.');
    }
    checkAmount(a, 'Gross asset value');
    checkAmount(i, 'Income collected');
    var assetFee = a * EXECUTOR_ASSET_RATE;
    var incomeFee = i * EXECUTOR_INCOME_RATE;
    var fee = assetFee + incomeFee;
    var minimumApplied = (a > 0 || i > 0) && fee < EXECUTOR_MINIMUM;
    if (minimumApplied) {
      fee = EXECUTOR_MINIMUM;
    }
    var vat = vatVendor ? fee * VAT_RATE : 0;
    return {
      assetFee: round2(assetFee),
      incomeFee: round2(incomeFee),
      fee: round2(fee),
      minimumApplied: minimumApplied,
      vat: round2(vat),
      total: round2(fee + vat)
    };
  }

  function daysBetween(fromISO, toISO) {
    var re = /^\d{4}-\d{2}-\d{2}$/;
    if (!re.test(fromISO) || !re.test(toISO)) {
      throw new RangeError('Enter both dates.');
    }
    var f = Date.parse(fromISO + 'T00:00:00Z');
    var t = Date.parse(toISO + 'T00:00:00Z');
    if (isNaN(f) || isNaN(t)) {
      throw new RangeError('Enter valid dates.');
    }
    var fy = Number(fromISO.slice(0, 4));
    var ty = Number(toISO.slice(0, 4));
    if (fy < MIN_YEAR || fy > MAX_YEAR || ty < MIN_YEAR || ty > MAX_YEAR) {
      throw new RangeError('Dates must be between ' + MIN_YEAR + ' and ' + MAX_YEAR + '.');
    }
    if (t < f) {
      throw new RangeError('The end date must be on or after the start date.');
    }
    return Math.round((t - f) / 86400000);
  }

  /* Simple interest, 365-day year, capped by the in duplum rule
     (arrear interest stops once it equals the outstanding capital). */
  function interest(principal, ratePct, days, arrearsAlready) {
    var p = toNumber(principal);
    var r = toNumber(ratePct);
    var d = toNumber(days);
    var prior = arrearsAlready == null || arrearsAlready === '' ? 0 : toNumber(arrearsAlready);
    if (!isFinite(p) || p <= 0) {
      throw new RangeError('Capital must be more than zero.');
    }
    if (!isFinite(r) || r < 0 || r > 100) {
      throw new RangeError('Rate must be between 0 and 100.');
    }
    if (!isFinite(d) || d < 0 || Math.floor(d) !== d) {
      throw new RangeError('Days must be a whole number of zero or more.');
    }
    if (!isFinite(prior) || prior < 0) {
      throw new RangeError('Interest already accrued must be zero or more.');
    }
    checkAmount(p, 'Capital');
    checkAmount(prior, 'Interest already accrued');
    var raw = p * (r / 100) * (d / 365);
    var room = Math.max(0, p - prior);
    var capped = Math.min(raw, room);
    return {
      principal: round2(p),
      prior: round2(prior),
      rate: r,
      rawInterest: round2(raw),
      interest: round2(capped),
      inDuplumApplied: raw > room,
      total: round2(p + prior + capped)
    };
  }

  function formatZAR(n) {
    var parts = round2(n).toFixed(2).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    return 'R\u00a0' + parts.join(',');
  }

  return {
    PRESCRIBED_RATE: PRESCRIBED_RATE,
    EXECUTOR_MINIMUM: EXECUTOR_MINIMUM,
    MAX_AMOUNT: MAX_AMOUNT,
    LONG_PERIOD_DAYS: LONG_PERIOD_DAYS,
    executorFee: executorFee,
    daysBetween: daysBetween,
    interest: interest,
    formatZAR: formatZAR,
    round2: round2
  };
}));
