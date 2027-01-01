'use strict';

// Single-engine adapter backed by calculator-kit (calc-kit.js + calc-descriptor.js).
// Zero duplicate formulas: all statutory math, rounding, and date-window checks execute inside the locked DAG engine.
(function (root) {
  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('sg-cpf-split: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    region: 'SG',
    jurisdiction: 'SG',
    taxYear: 2026,
    effectiveFrom: '2026-01-01',
    effectiveTo: '2026-12-31',
    reviewDue: '2027-01-01',
    authority: 'Central Provident Fund Board (CPF)',
    officialUrl: 'https://www.cpf.gov.sg/employer/employer-obligations/how-much-cpf-contributions-to-pay',
    checkedAt: '2026-12-31',
    currency: 'SGD',
    timeZone: 'Asia/Singapore'
  });

  const STORAGE_KEYS = Object.freeze({
    stateV1: 'sg-cpf-split.state.v1',
    stateV2: 'sg-cpf-split-state-v2',
    lang: 'sg-cpf-split.language'
  });

  const DEFAULT_EVAL_DATE = '2026-06-01';
  const ANNUAL_CEILING = Number(DESC.params.sg2026.annualCeiling);
  const OW_CEILING = Object.freeze({
    '2025': Number(DESC.params.sg2026.owCeiling2025),
    '2026': Number(DESC.params.sg2026.owCeiling2026)
  });

  function convertParamTable(rawTable) {
    const out = {};
    for (const [band, row] of Object.entries(rawTable)) {
      out[band] = Object.freeze({
        ee: Number(row.eeMilli) / 1000,
        er: Number(row.erMilli) / 1000,
        total: Number(row.totalMilli) / 1000,
        oa: Number(row.oaBps) / 10000,
        sa: Number(row.saBps) / 10000,
        ma: Number(row.maBps) / 10000,
        account: row.isRa ? 'RA' : 'SA'
      });
    }
    return Object.freeze(out);
  }

  const CPF_TABLES = Object.freeze({
    '2026': convertParamTable(DESC.params.sg2026.tables2026),
    '2025': convertParamTable(DESC.params.sg2026.tables2025)
  });

  const ageBandInput = DESC.inputs.find(i => i.id === 'ageBand');
  const AGE_BAND_ORDER = Object.freeze([...ageBandInput.options]);

  const DEFAULT_STATE = Object.freeze({
    schemaVersion: 2,
    year: '2026',
    ageBand: 'le35',
    monthlyOW: 7500,
    annualBonus: 15000,
    frsMet: false
  });

  const toNum = v => (typeof v === 'bigint' ? Number(v) : Number(v));
  const centsToDollars = v => toNum(v) / 100;

  function evalDateForYear(year) {
    return year === '2025' ? '2025-06-01' : DEFAULT_EVAL_DATE;
  }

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

  function checkReviewDue(now = new Date()) {
    if (!LAW_META.reviewDue) return { due: false, localDate: null };
    return CK.checkLawReviewDue(LAW_META, now);
  }

  function evaluate(rawInput, options = {}) {
    if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
      return { ok: false, status: 'invalid', errorField: null, reason: 'invalid-input', reviewNotice: checkReviewDue(options.now) };
    }
    const yearVal = rawInput.year === '2025' ? '2025' : (rawInput.year === undefined ? '2026' : rawInput.year);
    const evalDate = Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined
      ? options.evaluationDate
      : evalDateForYear(yearVal);
    const now = options.now instanceof Date ? options.now : new Date();
    const res = engine.evaluate(rawInput, { evaluationDate: evalDate, now });
    if (!res || !res.actionsAllowed) {
      return {
        ok: false,
        status: res?.status || 'invalid',
        errorField: res?.errorField || null,
        reason: res?.reason || 'validation-error',
        reviewNotice: res?.reviewNotice || checkReviewDue(now)
      };
    }
    const rawOut = res.snapshot.outputs;
    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate,
      reviewNotice: res.snapshot.reviewNotice
    };
    for (const [k, v] of Object.entries(rawOut)) {
      out[k] = typeof v === 'bigint' ? v.toString() : v;
    }
    return out;
  }

  function resolveYearBandFromRule(bandRule) {
    if (!bandRule || typeof bandRule !== 'object') return { year: '2026', ageBand: 'le35' };
    for (const year of ['2026', '2025']) {
      for (const band of AGE_BAND_ORDER) {
        const ref = CPF_TABLES[year][band];
        if (
          ref.ee === bandRule.ee &&
          ref.er === bandRule.er &&
          ref.total === bandRule.total &&
          ref.oa === bandRule.oa &&
          ref.sa === bandRule.sa &&
          ref.ma === bandRule.ma &&
          ref.account === bandRule.account
        ) {
          return { year, ageBand: band };
        }
      }
    }
    return { year: '2026', ageBand: 'le35' };
  }

  // Backward-compatible wrapper delegating 100% to the single calculator-kit engine.
  function computeWageCpf(eligibleWage, bandRule, frsMet = false, isBonus = false) {
    const wageNum = Number(eligibleWage);
    const cleanWage = Number.isFinite(wageNum) ? Math.max(0, Math.round(wageNum)) : 0;
    if (cleanWage <= 0) {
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
    const { year, ageBand } = resolveYearBandFromRule(bandRule);
    if (isBonus) {
      const capped = Math.min(cleanWage, ANNUAL_CEILING);
      const res = engine.evaluate(
        { year, ageBand, monthlyOW: '0', annualBonus: String(capped), frsMet: Boolean(frsMet) },
        { evaluationDate: evalDateForYear(year) }
      );
      const o = res.snapshot.outputs;
      return {
        eligibleWage: capped,
        totalCpf: toNum(o.awTotalCpf),
        employeeCpf: toNum(o.awEmployeeCpf),
        employerCpf: toNum(o.awEmployerCpf),
        oa: centsToDollars(o.awOaCents),
        saRa: centsToDollars(o.awSaRaCents),
        ma: centsToDollars(o.awMaCents),
        raRedirected: centsToDollars(o.awRaRedirectedCents)
      };
    }
    const owMax = OW_CEILING[year];
    const evalWage = Math.min(cleanWage, owMax);
    const res = engine.evaluate(
      { year, ageBand, monthlyOW: String(evalWage), annualBonus: '0', frsMet: Boolean(frsMet) },
      { evaluationDate: evalDateForYear(year) }
    );
    const o = res.snapshot.outputs;
    return {
      eligibleWage: evalWage,
      totalCpf: toNum(o.monthlyTotalCpf),
      employeeCpf: toNum(o.monthlyEmployeeCpf),
      employerCpf: toNum(o.monthlyEmployerCpf),
      oa: centsToDollars(o.monthlyOaCents),
      saRa: centsToDollars(o.monthlySaRaCents),
      ma: centsToDollars(o.monthlyMaCents),
      raRedirected: centsToDollars(o.monthlyRaRedirectedCents)
    };
  }

  function computeCpfSplit(rawConfig = {}, options = {}) {
    const config = normalizeConfig(rawConfig);
    const evalDate = options.evaluationDate ?? evalDateForYear(config.year);
    const now = options.now instanceof Date ? options.now : new Date();
    const res = engine.evaluate(
      {
        year: config.year,
        ageBand: config.ageBand,
        monthlyOW: String(config.monthlyOW),
        annualBonus: String(config.annualBonus),
        frsMet: config.frsMet
      },
      { evaluationDate: evalDate, now }
    );
    if (!res || !res.actionsAllowed) {
      throw new Error(`sg-cpf-split evaluation failed: ${res?.reason || 'unknown'}`);
    }
    const o = res.snapshot.outputs;
    const bandRule = CPF_TABLES[config.year][config.ageBand];
    const eligibleOW = toNum(o.eligibleOW);
    const eligibleAW = toNum(o.eligibleAW);

    return {
      config,
      bandRule,
      ruleSetId: res.snapshot.ruleSetId,
      reviewNotice: res.snapshot.reviewNotice,
      owCeiling: toNum(o.owCeiling),
      annualCeiling: toNum(o.annualCeiling),
      eligibleOW,
      excessOW: toNum(o.excessOW),
      monthly: {
        eligibleWage: eligibleOW,
        totalCpf: toNum(o.monthlyTotalCpf),
        employeeCpf: toNum(o.monthlyEmployeeCpf),
        employerCpf: toNum(o.monthlyEmployerCpf),
        oa: centsToDollars(o.monthlyOaCents),
        saRa: centsToDollars(o.monthlySaRaCents),
        ma: centsToDollars(o.monthlyMaCents),
        raRedirected: centsToDollars(o.monthlyRaRedirectedCents)
      },
      takeHomeMonthly: toNum(o.takeHomeMonthly),
      annualGross: toNum(o.annualGross),
      annualEligibleOW: toNum(o.annualEligibleOW),
      awCeiling: toNum(o.awCeiling),
      eligibleAW,
      excessAW: toNum(o.excessAW),
      annualEligibleTotal: toNum(o.annualEligibleTotal),
      annualExemptWage: toNum(o.annualExemptWage),
      awCpf: {
        eligibleWage: eligibleAW,
        totalCpf: toNum(o.awTotalCpf),
        employeeCpf: toNum(o.awEmployeeCpf),
        employerCpf: toNum(o.awEmployerCpf),
        oa: centsToDollars(o.awOaCents),
        saRa: centsToDollars(o.awSaRaCents),
        ma: centsToDollars(o.awMaCents),
        raRedirected: centsToDollars(o.awRaRedirectedCents)
      },
      annualTotalCpf: toNum(o.annualTotalCpf),
      annualEmployeeCpf: toNum(o.annualEmployeeCpf),
      annualEmployerCpf: toNum(o.annualEmployerCpf),
      annualOa: centsToDollars(o.annualOaCents),
      annualSaRa: centsToDollars(o.annualSaRaCents),
      annualMa: centsToDollars(o.annualMaCents),
      annualTakeHome: toNum(o.annualTakeHome),
      status: String(o.status)
    };
  }

  // Non-destructive v1 -> v2 storage migration (preserves legacy key untouched & protects corrupt/future v2).
  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    if (raw.schemaVersion !== 2) return false;
    if (!['2025', '2026'].includes(raw.year)) return false;
    if (!AGE_BAND_ORDER.includes(raw.ageBand)) return false;
    if (typeof raw.frsMet !== 'boolean') return false;
    const ow = String(raw.monthlyOW);
    const aw = String(raw.annualBonus);
    return evaluate({ year: raw.year, ageBand: raw.ageBand, monthlyOW: ow, annualBonus: aw, frsMet: raw.frsMet }).ok === true;
  }

  function transformV1ToV2(v1) {
    if (!v1 || typeof v1 !== 'object' || Array.isArray(v1)) {
      throw new Error('invalid-v1-state');
    }
    const norm = normalizeConfig(v1);
    return {
      schemaVersion: 2,
      year: norm.year,
      ageBand: norm.ageBand,
      monthlyOW: norm.monthlyOW,
      annualBonus: norm.annualBonus,
      frsMet: norm.frsMet
    };
  }

  function projectV2ToV1(v2) {
    if (!isValidStateV2(v2)) return { lossless: false, v1State: null };
    return {
      lossless: true,
      v1State: {
        schemaVersion: 1,
        year: v2.year,
        ageBand: v2.ageBand,
        monthlyOW: Number(v2.monthlyOW),
        annualBonus: Number(v2.annualBonus),
        frsMet: Boolean(v2.frsMet)
      }
    };
  }

  function loadMigratedState(storage) {
    const emptyRes = () => ({ status: 'empty', state: normalizeConfig(DEFAULT_STATE), preservedProtected: false });
    if (!storage || typeof storage.getItem !== 'function') return emptyRes();
    let v2Raw = null;
    try { v2Raw = storage.getItem(STORAGE_KEYS.stateV2); } catch { return emptyRes(); }
    if (v2Raw !== null) {
      let parsed = null;
      try { parsed = JSON.parse(v2Raw); } catch {
        return { status: 'corrupt-v2-preserved', state: normalizeConfig(DEFAULT_STATE), preservedProtected: true };
      }
      if (typeof parsed?.schemaVersion === 'number' && parsed.schemaVersion > 2) {
        return { status: 'unsupported-future-schema-preserved', state: normalizeConfig(DEFAULT_STATE), preservedProtected: true };
      }
      if (isValidStateV2(parsed)) {
        return { status: 'already-v2', state: normalizeConfig(parsed), preservedProtected: false };
      }
      return { status: 'invalid-v2-preserved', state: normalizeConfig(DEFAULT_STATE), preservedProtected: true };
    }
    let v1Raw = null;
    try { v1Raw = storage.getItem(STORAGE_KEYS.stateV1); } catch { return emptyRes(); }
    if (v1Raw === null) return emptyRes();
    let parsedV1 = null;
    try { parsedV1 = JSON.parse(v1Raw); } catch {
      return { status: 'invalid-v1-preserved', state: normalizeConfig(DEFAULT_STATE), preservedProtected: false };
    }
    try {
      const candidate = transformV1ToV2(parsedV1);
      if (!isValidStateV2(candidate)) {
        return { status: 'validation-failed-preserved', state: normalizeConfig(DEFAULT_STATE), preservedProtected: false };
      }
      const serialized = JSON.stringify(candidate);
      if (typeof storage.setItem === 'function') {
        try {
          if (storage.getItem(STORAGE_KEYS.stateV2) === null) {
            storage.setItem(STORAGE_KEYS.stateV2, serialized);
          }
        } catch {
          // Ignore storage quota or private mode restrictions cleanly.
        }
      }
      return { status: 'migrated', state: normalizeConfig(candidate), preservedProtected: false };
    } catch {
      return { status: 'transform-failed-preserved', state: normalizeConfig(DEFAULT_STATE), preservedProtected: false };
    }
  }

  const api = {
    LAW_META,
    STORAGE_KEYS,
    DEFAULT_EVAL_DATE,
    DEFAULT_STATE,
    ANNUAL_CEILING,
    OW_CEILING,
    CPF_TABLES,
    AGE_BAND_ORDER,
    normalizeConfig,
    checkReviewDue,
    evaluate,
    computeWageCpf,
    computeCpfSplit,
    isValidStateV2,
    transformV1ToV2,
    projectV2ToV1,
    loadMigratedState
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SG_CPF_CALC = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
