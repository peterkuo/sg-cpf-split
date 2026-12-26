'use strict';

// Singapore CPF Contribution, Account Allocation & Wage Ceiling Model (2025–2026).
// Applies to Singapore Citizens & 3rd-year+ SPRs earning > S$750/month (with phase-in <= S$750).

const ANNUAL_CEILING = 102000;
const OW_CEILING = Object.freeze({
  '2025': 7400,
  '2026': 8000
});

// Official CPF allocation ratios (out of total contribution) and contribution rates.
// Effective Jan 2025, Special Account (SA) closes at age 55; retirement slice routes to RA (up to FRS).
const CPF_TABLES = Object.freeze({
  '2026': {
    'le35':   { ee: 0.200, er: 0.170, total: 0.370, oa: 0.6217, sa: 0.1621, ma: 0.2162, account: 'SA' },
    '36to45': { ee: 0.200, er: 0.170, total: 0.370, oa: 0.5677, sa: 0.1891, ma: 0.2432, account: 'SA' },
    '46to50': { ee: 0.200, er: 0.170, total: 0.370, oa: 0.5136, sa: 0.2162, ma: 0.2702, account: 'SA' },
    '51to55': { ee: 0.200, er: 0.170, total: 0.370, oa: 0.4055, sa: 0.3108, ma: 0.2837, account: 'SA' },
    '56to60': { ee: 0.180, er: 0.160, total: 0.340, oa: 0.3530, sa: 0.3382, ma: 0.3088, account: 'RA' },
    '61to65': { ee: 0.125, er: 0.125, total: 0.250, oa: 0.1400, sa: 0.4400, ma: 0.4200, account: 'RA' },
    '66to70': { ee: 0.075, er: 0.090, total: 0.165, oa: 0.0607, sa: 0.3030, ma: 0.6363, account: 'RA' },
    'gt70':   { ee: 0.050, er: 0.075, total: 0.125, oa: 0.0800, sa: 0.0800, ma: 0.8400, account: 'RA' }
  },
  '2025': {
    'le35':   { ee: 0.200, er: 0.170, total: 0.370, oa: 0.6217, sa: 0.1621, ma: 0.2162, account: 'SA' },
    '36to45': { ee: 0.200, er: 0.170, total: 0.370, oa: 0.5677, sa: 0.1891, ma: 0.2432, account: 'SA' },
    '46to50': { ee: 0.200, er: 0.170, total: 0.370, oa: 0.5136, sa: 0.2162, ma: 0.2702, account: 'SA' },
    '51to55': { ee: 0.200, er: 0.170, total: 0.370, oa: 0.4055, sa: 0.3108, ma: 0.2837, account: 'SA' },
    '56to60': { ee: 0.170, er: 0.155, total: 0.325, oa: 0.3694, sa: 0.3076, ma: 0.3230, account: 'RA' },
    '61to65': { ee: 0.115, er: 0.120, total: 0.235, oa: 0.1490, sa: 0.4042, ma: 0.4468, account: 'RA' },
    '66to70': { ee: 0.075, er: 0.090, total: 0.165, oa: 0.0607, sa: 0.3030, ma: 0.6363, account: 'RA' },
    'gt70':   { ee: 0.050, er: 0.075, total: 0.125, oa: 0.0800, sa: 0.0800, ma: 0.8400, account: 'RA' }
  }
});

const AGE_BAND_ORDER = Object.freeze([
  'le35', '36to45', '46to50', '51to55', '56to60', '61to65', '66to70', 'gt70'
]);

const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

function normalizeConfig(raw = {}) {
  const year = raw.year === '2025' ? '2025' : '2026';
  const ageBand = AGE_BAND_ORDER.includes(raw.ageBand) ? raw.ageBand : 'le35';
  const monthlyOWRaw = Number(raw.monthlyOW);
  const monthlyOW = Number.isFinite(monthlyOWRaw)
    ? Math.max(0, Math.min(50000, Math.round(monthlyOWRaw)))
    : 7500;
  const annualBonusRaw = Number(raw.annualBonus);
  const annualBonus = Number.isFinite(annualBonusRaw)
    ? Math.max(0, Math.min(300000, Math.round(annualBonusRaw)))
    : 15000;
  const frsMet = Boolean(raw.frsMet);
  return { year, ageBand, monthlyOW, annualBonus, frsMet };
}

// Compute CPF contribution & OA/SA/RA/MA split for an eligible wage amount.
// Per CPF Board rounding: Total CPF rounded to nearest dollar, Employee CPF floored to nearest dollar,
// Employer CPF = Total - Employee. Allocation computes MA first, then SA/RA, remainder to OA.
function computeWageCpf(eligibleWage, bandRule, frsMet, isBonus = false) {
  if (eligibleWage <= 0) {
    return {
      eligibleWage: 0,
      totalCpf: 0,
      employeeCpf: 0,
      employerCpf: 0,
      oa: 0,
      saRa: 0,
      ma: 0,
      raRedirected: 0
    };
  }

  let totalCpf = 0;
  let employeeCpf = 0;
  if (!isBonus && eligibleWage <= 50) {
    totalCpf = 0;
    employeeCpf = 0;
  } else if (!isBonus && eligibleWage <= 500) {
    totalCpf = Math.round(eligibleWage * bandRule.er);
    employeeCpf = 0;
  } else if (!isBonus && eligibleWage <= 750) {
    employeeCpf = Math.floor(3 * bandRule.ee * (eligibleWage - 500));
    totalCpf = Math.round(eligibleWage * bandRule.er) + employeeCpf;
  } else {
    totalCpf = Math.round(eligibleWage * bandRule.total);
    employeeCpf = Math.floor(eligibleWage * bandRule.ee);
  }
  const employerCpf = Math.max(0, totalCpf - employeeCpf);

  const ma = round2(totalCpf * bandRule.ma);
  const saRaBase = round2(totalCpf * bandRule.sa);
  const redirectRa = bandRule.account === 'RA' && frsMet;
  const saRa = redirectRa ? 0 : saRaBase;
  const raRedirected = redirectRa ? saRaBase : 0;
  const oa = round2(Math.max(0, totalCpf - ma - saRa));

  return {
    eligibleWage,
    totalCpf,
    employeeCpf,
    employerCpf,
    oa,
    saRa,
    ma,
    raRedirected
  };
}

function computeCpfSplit(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const bandRule = CPF_TABLES[config.year][config.ageBand];
  const owCeiling = OW_CEILING[config.year];

  const eligibleOW = Math.min(config.monthlyOW, owCeiling);
  const excessOW = Math.max(0, config.monthlyOW - owCeiling);
  const monthly = computeWageCpf(eligibleOW, bandRule, config.frsMet, false);
  const takeHomeMonthly = Math.max(0, config.monthlyOW - monthly.employeeCpf);

  const annualGross = config.monthlyOW * 12 + config.annualBonus;
  const annualEligibleOW = eligibleOW * 12;
  const awCeiling = Math.max(0, ANNUAL_CEILING - annualEligibleOW);
  const eligibleAW = Math.min(config.annualBonus, awCeiling);
  const excessAW = Math.max(0, config.annualBonus - awCeiling);
  const annualExemptWage = excessOW * 12 + excessAW;
  const annualEligibleTotal = annualEligibleOW + eligibleAW;

  const awCpf = computeWageCpf(eligibleAW, bandRule, config.frsMet, true);

  const annualTotalCpf = monthly.totalCpf * 12 + awCpf.totalCpf;
  const annualEmployeeCpf = monthly.employeeCpf * 12 + awCpf.employeeCpf;
  const annualEmployerCpf = monthly.employerCpf * 12 + awCpf.employerCpf;
  const annualOa = round2(monthly.oa * 12 + awCpf.oa);
  const annualSaRa = round2(monthly.saRa * 12 + awCpf.saRa);
  const annualMa = round2(monthly.ma * 12 + awCpf.ma);
  const annualTakeHome = Math.max(0, annualGross - annualEmployeeCpf);

  // Status for quick badge display
  let status = 'within';
  if (config.monthlyOW <= 750 && config.monthlyOW > 0) status = 'lowWage';
  else if (excessAW > 0 && excessOW > 0) status = 'bothCapped';
  else if (excessAW > 0) status = 'awCapped';
  else if (excessOW > 0) status = 'owCapped';

  return {
    config,
    bandRule,
    owCeiling,
    annualCeiling: ANNUAL_CEILING,
    eligibleOW,
    excessOW,
    monthly,
    takeHomeMonthly,
    annualGross,
    annualEligibleOW,
    awCeiling,
    eligibleAW,
    excessAW,
    annualEligibleTotal,
    annualExemptWage,
    awCpf,
    annualTotalCpf,
    annualEmployeeCpf,
    annualEmployerCpf,
    annualOa,
    annualSaRa,
    annualMa,
    annualTakeHome,
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    ANNUAL_CEILING,
    OW_CEILING,
    CPF_TABLES,
    AGE_BAND_ORDER,
    normalizeConfig,
    computeWageCpf,
    computeCpfSplit
  };
}
