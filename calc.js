/* sg-calc engine — CPF contributions from 1 January 2026. All values in SGD. */
(function (g) {
  'use strict';

  var BANDS = [
    { id: 'le55',  label: '55 and below',    er: 0.17,  ee: 0.20,  phase: 0.60,  er25: 0.17,  ee25: 0.20 },
    { id: '55_60', label: 'Above 55 to 60',  er: 0.16,  ee: 0.18,  phase: 0.54,  er25: 0.155, ee25: 0.17 },
    { id: '60_65', label: 'Above 60 to 65',  er: 0.125, ee: 0.125, phase: 0.375, er25: 0.12,  ee25: 0.115 },
    { id: '65_70', label: 'Above 65 to 70',  er: 0.09,  ee: 0.075, phase: 0.225, er25: 0.09,  ee25: 0.075 },
    { id: 'gt70',  label: 'Above 70',        er: 0.075, ee: 0.05,  phase: 0.15,  er25: 0.075, ee25: 0.05 }
  ];

  var RATES = {
    owCeiling: 8000,
    owCeiling2025: 7400,
    awCeiling: 102000,
    lowWage: 750,
    nilWage: 50
  };

  function round0(v) { return Math.round(v + 1e-9); }
  function floor0(v) { return Math.floor(v + 1e-9); }
  function band(id) {
    for (var i = 0; i < BANDS.length; i++) { if (BANDS[i].id === id) { return BANDS[i]; } }
    return BANDS[0];
  }

  function calc(o) {
    o = o || {};
    var ow = Math.max(0, +o.ow || 0);
    var aw = Math.max(0, +o.aw || 0);
    var awYtd = Math.max(0, +o.awYtd || 0);
    var months = Math.min(12, Math.max(1, parseInt(o.monthsOw, 10) || 12));
    var b = band(o.age);
    var tw = ow + aw;

    var owSubject = Math.min(ow, RATES.owCeiling);
    var annualOw = owSubject * months;
    var awRoom = Math.max(0, RATES.awCeiling - annualOw - awYtd);
    var awSubject = Math.min(aw, awRoom);

    var total, ee, er;
    if (tw <= RATES.nilWage) {
      total = 0; ee = 0; er = 0;
    } else if (tw <= 500) {
      total = round0((b.er + b.ee) * tw); ee = 0; er = total;
    } else if (tw <= RATES.lowWage) {
      var phase = b.phase * (tw - 500);
      total = round0(b.er * tw + 2 * phase);
      ee = floor0(phase);
      er = total - ee;
    } else {
      total = round0((b.er + b.ee) * owSubject + (b.er + b.ee) * awSubject);
      ee = floor0(b.ee * owSubject + b.ee * awSubject);
      er = total - ee;
    }

    // 2025 comparison: same wages, old ceiling and old rates
    var owSubject25 = Math.min(ow, RATES.owCeiling2025);
    var annualOw25 = owSubject25 * months;
    var awRoom25 = Math.max(0, RATES.awCeiling - annualOw25 - awYtd);
    var awSubject25 = Math.min(aw, awRoom25);
    var total25, ee25, er25;
    if (tw <= RATES.nilWage) {
      total25 = 0; ee25 = 0; er25 = 0;
    } else if (tw <= 500) {
      total25 = round0((b.er25 + b.ee25) * tw); ee25 = 0; er25 = total25;
    } else if (tw <= RATES.lowWage) {
      var phase25 = b.ee25 * 3 * (tw - 500);
      total25 = round0(b.er25 * tw + 2 * phase25);
      ee25 = floor0(phase25);
      er25 = total25 - ee25;
    } else {
      total25 = round0((b.er25 + b.ee25) * owSubject25 + (b.er25 + b.ee25) * awSubject25);
      ee25 = floor0(b.ee25 * owSubject25 + b.ee25 * awSubject25);
      er25 = total25 - ee25;
    }

    return {
      age: b.id, bandLabel: b.label, erRate: b.er, eeRate: b.ee,
      ow: ow, aw: aw, awYtd: awYtd, monthsOw: months,
      owSubject: owSubject, awRoom: awRoom, awSubject: awSubject,
      total: total, employee: ee, employer: er,
      takeHome: ow + aw - ee,
      employerCost: ow + aw + er,
      total2025: total25, employee2025: ee25, employer2025: er25,
      takeHome2025: ow + aw - ee25,
      takeHomeDiff: (ow + aw - ee) - (ow + aw - ee25),
      employeeDiff: ee - ee25,
      employerDiff: er - er25,
      offset: 0.5 * Math.max(0, er - er25),
      effectiveEmployee: tw > 0 ? ee / tw : 0,
      totalRate: b.er + b.ee
    };
  }

  var api = { RATES: RATES, BANDS: BANDS, band: band, calc: calc, round0: round0, floor0: floor0 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  g.SGCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
