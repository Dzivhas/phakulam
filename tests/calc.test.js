/* Run: node tests/calc.test.js */
/* global require */
'use strict';
var assert = require('assert');
var C = require('../assets/calc.js');
var n = 0;
function t(name, fn) { fn(); n += 1; console.log('ok', n, name); }

t('estate: 2.5m assets + 50k income, VAT vendor', function () {
  var r = C.executorFee(2500000, 50000, true);
  assert.strictEqual(r.fee, 90500); assert.strictEqual(r.vat, 13575); assert.strictEqual(r.total, 104075);
});
t('estate: same, not a VAT vendor', function () {
  var r = C.executorFee(2500000, 50000, false);
  assert.strictEqual(r.total, 90500); assert.strictEqual(r.vat, 0);
});
t('estate: R5,000 assets -> R350 minimum', function () {
  var r = C.executorFee(5000, 0, false);
  assert.strictEqual(r.fee, 350); assert.ok(r.minimumApplied);
});
t('estate: minimum + VAT = 402.50', function () {
  assert.strictEqual(C.executorFee(5000, 0, true).total, 402.5);
});
t('estate: R10,000 exactly at threshold (350) not flagged', function () {
  var r = C.executorFee(10000, 0, false); assert.strictEqual(r.fee, 350); assert.ok(!r.minimumApplied);
});
t('estate: zero estate -> zero, no minimum', function () {
  assert.strictEqual(C.executorFee(0, 0, false).total, 0);
});
t('estate: negative rejected', function () {
  assert.throws(function () { C.executorFee(-1000, 0, false); }, RangeError);
});
t('estate: empty assets rejected', function () {
  assert.throws(function () { C.executorFee('', 0, false); }, RangeError);
});
t('interest: default rate is 10.25 from 2026-03-01', function () {
  assert.strictEqual(C.PRESCRIBED_RATE.rate, 10.25); assert.strictEqual(C.PRESCRIBED_RATE.from, '2026-03-01');
});
t('interest: 150,000 @10.25% 180 days = 7,582.19', function () {
  assert.strictEqual(C.interest(150000, 10.25, 180).interest, 7582.19);
});
t('interest: in duplum caps 15 years at capital', function () {
  var r = C.interest(100000, 10.25, 5475); assert.strictEqual(r.interest, 100000); assert.ok(r.inDuplumApplied); assert.strictEqual(r.total, 200000);
});
t('interest: in duplum counts prior arrears', function () {
  var r = C.interest(100000, 10.25, 365, 95000); assert.strictEqual(r.interest, 5000); assert.ok(r.inDuplumApplied);
});
t('interest: fractional days rejected', function () {
  assert.throws(function () { C.interest(1000, 10.25, 1.9); }, RangeError);
});
t('interest: negative principal rejected', function () {
  assert.throws(function () { C.interest(-5, 10.25, 10); }, RangeError);
});
t('days: 2026-03-01 to 2026-08-28 = 180', function () {
  assert.strictEqual(C.daysBetween('2026-03-01', '2026-08-28'), 180);
});
t('days: reversed dates rejected', function () {
  assert.throws(function () { C.daysBetween('2026-05-01', '2026-04-01'); }, RangeError);
});
t('format: 2 decimals, SA style', function () {
  assert.strictEqual(C.formatZAR(104075), 'R\u00a0104\u00a0075,00');
  assert.strictEqual(C.formatZAR(7582.192), 'R\u00a07\u00a0582,19');
});
t('limits: estate over R10 billion rejected', function () {
  assert.throws(function () { C.executorFee(1e30, 0, false); }, RangeError);
  assert.throws(function () { C.executorFee(1000, 1e11, false); }, RangeError);
});
t('limits: estate of exactly R10 billion allowed', function () {
  assert.strictEqual(C.executorFee(10000000000, 0, false).fee, 350000000);
});
t('limits: capital or prior interest over R10 billion rejected', function () {
  assert.throws(function () { C.interest(1e300, 10.25, 10); }, RangeError);
  assert.throws(function () { C.interest(1000, 10.25, 10, 2e10); }, RangeError);
});
t('limits: dates outside 1900-2100 rejected', function () {
  assert.throws(function () { C.daysBetween('2026-03-01', '9999-12-31'); }, RangeError);
  assert.throws(function () { C.daysBetween('1899-12-31', '2026-03-01'); }, RangeError);
  assert.strictEqual(C.daysBetween('2100-12-30', '2100-12-31'), 1);
});
t('limits: long-period warning threshold is about 30 years', function () {
  assert.strictEqual(C.LONG_PERIOD_DAYS, 10950);
});
console.log('All ' + n + ' calculator tests passed');
