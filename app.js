'use strict';

const calcApi = globalThis.SG_CPF_CALC;
const {
  LAW_META,
  STORAGE_KEYS,
  CPF_TABLES,
  DEFAULT_STATE,
  normalizeConfig,
  checkReviewDue,
  evaluate,
  computeCpfSplit,
  projectV2ToV1,
  loadMigratedState
} = calcApi;

const el = id => document.getElementById(id);
const storageKey = STORAGE_KEYS.lang;
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const browserStorage = {
  getItem: key => { try { return localStorage.getItem(key); } catch { return null; } },
  setItem: (key, value) => { try { localStorage.setItem(key, value); } catch {} },
  removeItem: key => { try { localStorage.removeItem(key); } catch {} }
};

const initialLoad = loadMigratedState(browserStorage);
let state = initialLoad.state;
let preserveProtectedV2 = initialLoad.preservedProtected;
let drafts = {
  monthlyOW: String(state.monthlyOW),
  annualBonus: String(state.annualBonus)
};
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function saveState() {
  if (preserveProtectedV2) return;
  const v2 = {
    schemaVersion: 2,
    year: state.year,
    ageBand: state.ageBand,
    monthlyOW: state.monthlyOW,
    annualBonus: state.annualBonus,
    frsMet: Boolean(state.frsMet)
  };
  try {
    localStorage.setItem(STORAGE_KEYS.stateV2, JSON.stringify(v2));
    const projected = projectV2ToV1(v2);
    if (projected.lossless && projected.v1State) {
      localStorage.setItem(STORAGE_KEYS.stateV1, JSON.stringify(projected.v1State));
    }
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtSgd(amount, decimals = 0) {
  const opts = decimals > 0
    ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
    : { maximumFractionDigits: 0 };
  return 'S$' + amount.toLocaleString('en-US', opts);
}

function fmtNum(amount) {
  return Math.round(amount).toLocaleString('en-US');
}

function fmtSplit(amount) {
  return Number.isInteger(amount) ? fmtSgd(amount, 0) : fmtSgd(amount, 2);
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderSplitBar(res) {
  const svg = el('splitBarSvg');
  if (!svg) return;
  const W = 600;
  const H = 22;
  const total = res ? res.monthly.totalCpf : 0;
  if (total <= 0) {
    svg.replaceChildren(svgEl('rect', { x: 0, y: 0, width: W, height: H, rx: 6, fill: '#e2e0d5' }));
    return;
  }
  const oaW = (res.monthly.oa / total) * W;
  const saW = (res.monthly.saRa / total) * W;
  const maW = Math.max(0, W - oaW - saW);
  const nodes = [];
  if (oaW > 0.5) nodes.push(svgEl('rect', { x: 0, y: 0, width: oaW, height: H, fill: '#2f5746' }));
  if (saW > 0.5) nodes.push(svgEl('rect', { x: oaW, y: 0, width: saW, height: H, fill: '#b57c2e' }));
  if (maW > 0.5) nodes.push(svgEl('rect', { x: oaW + saW, y: 0, width: maW, height: H, fill: '#3b6e75' }));
  svg.replaceChildren(...nodes);
}

function renderCeilingBar(res) {
  const svg = el('ceilingSvg');
  if (!svg) return;
  const W = 640;
  const barY = 24;
  const barH = 24;
  const padX = 12;
  const trackW = W - padX * 2;
  if (!res) {
    svg.replaceChildren(svgEl('rect', { x: padX, y: barY, width: trackW, height: barH, rx: 6, fill: '#ebe8dd' }));
    return;
  }
  const cap = res.annualCeiling;
  const scaleMax = Math.max(cap * 1.15, res.annualGross, cap);
  const xOf = amt => padX + (Math.min(scaleMax, Math.max(0, amt)) / scaleMax) * trackW;

  const nodes = [];
  nodes.push(svgEl('rect', { x: padX, y: barY, width: trackW, height: barH, rx: 6, fill: '#ebe8dd' }));

  const owW = Math.max(0, xOf(res.annualEligibleOW) - padX);
  const awStart = padX + owW;
  const awW = Math.max(0, xOf(res.annualEligibleOW + res.eligibleAW) - awStart);
  const exStart = awStart + awW;
  const exW = Math.max(0, xOf(res.annualGross) - exStart);

  if (owW > 0.5) nodes.push(svgEl('rect', { x: padX, y: barY, width: owW, height: barH, fill: '#2f5746' }));
  if (awW > 0.5) nodes.push(svgEl('rect', { x: awStart, y: barY, width: awW, height: barH, fill: '#b57c2e' }));
  if (exW > 0.5) nodes.push(svgEl('rect', { x: exStart, y: barY, width: exW, height: barH, fill: '#c6c3b6' }));

  const capX = xOf(cap);
  nodes.push(svgEl('line', {
    x1: capX, y1: 14, x2: capX, y2: barY + barH + 5,
    stroke: '#252f28', 'stroke-width': 2, 'stroke-dasharray': '3 2'
  }));
  nodes.push(svgEl('text', {
    x: Math.min(W - padX - 4, capX), y: 11,
    'text-anchor': capX > W * 0.72 ? 'end' : 'middle',
    fill: '#252f28', 'font-size': 11, 'font-weight': 700
  }, 'S$102,000 cap'));

  nodes.push(svgEl('text', { x: padX, y: 71, 'text-anchor': 'start', fill: '#5b665e', 'font-size': 11 }, 'S$0'));
  nodes.push(svgEl('text', {
    x: W - padX, y: 71, 'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
  }, fmtSgd(res.annualGross) + ' gross'));

  svg.replaceChildren(...nodes);
}

function updateReviewBanner(reviewNotice) {
  const banner = el('reviewBanner');
  if (!banner) return;
  const t = messages[currentLang()];
  const notice = reviewNotice || checkReviewDue();
  if (notice && notice.due) {
    banner.textContent = t.reviewDueNotice.replace('{date}', LAW_META.reviewDue);
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'sg-cpf-split', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

function renderControlStates() {
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.year === state.year));
  }
  for (const btn of document.querySelectorAll('[data-age]')) {
    const band = btn.dataset.age;
    btn.setAttribute('aria-pressed', String(band === state.ageBand));
    const rateNode = btn.querySelector('.age-rate');
    if (rateNode) {
      const rate = CPF_TABLES[state.year][band].total * 100;
      rateNode.textContent = rate.toFixed(1).replace(/\.0$/, '') + '%';
    }
  }
  el('frsBtn').setAttribute('aria-pressed', String(state.frsMet));
}

function renderRetracted(errField, reviewNotice) {
  const t = messages[currentLang()];
  updateReviewBanner(reviewNotice);
  renderControlStates();

  const pill = el('statusPill');
  pill.dataset.status = 'invalid';
  pill.textContent = t.statusInvalid;

  for (const id of ['takeHomeValue', 'totalCpfValue', 'splitOaVal', 'splitSaVal', 'splitMaVal', 'bdAnnualOw', 'bdAwCap', 'bdEligAw', 'bdAnnualCpf']) {
    el(id).textContent = '—';
  }
  for (const id of ['splitOaPct', 'splitSaPct', 'splitMaPct']) {
    el(id).textContent = '—';
  }
  el('heroSub').textContent = '';
  el('totalCpfMeta').textContent = '';
  el('annualSplitLine').textContent = '';
  el('raNote').hidden = true;
  el('copySummary').disabled = true;

  const owInput = el('owInput');
  const awInput = el('awInput');
  const owNote = el('owNote');
  const awNote = el('awNote');

  const owBad = errField === 'monthlyOW';
  const awBad = errField === 'annualBonus';
  owInput.setAttribute('aria-invalid', String(owBad));
  awInput.setAttribute('aria-invalid', String(awBad));
  owNote.classList.toggle('field-error', owBad);
  awNote.classList.toggle('field-error', awBad);
  owNote.textContent = owBad ? t.errOwInvalid : '';
  awNote.textContent = awBad ? t.errAwInvalid : '';

  renderSplitBar(null);
  renderCeilingBar(null);
}

function render() {
  const code = currentLang();
  const t = messages[code];

  const owCheck = evaluate({
    year: state.year,
    ageBand: state.ageBand,
    monthlyOW: drafts.monthlyOW,
    annualBonus: drafts.annualBonus,
    frsMet: state.frsMet
  });
  if (!owCheck.ok) {
    renderRetracted(owCheck.errorField, owCheck.reviewNotice);
    return;
  }

  const res = computeCpfSplit(state);
  state = res.config;
  updateReviewBanner(res.reviewNotice);
  el('copySummary').disabled = false;

  // Clear any prior validation errors
  el('owInput').setAttribute('aria-invalid', 'false');
  el('awInput').setAttribute('aria-invalid', 'false');
  el('owNote').classList.remove('field-error');
  el('awNote').classList.remove('field-error');

  // Status pill
  const pill = el('statusPill');
  pill.dataset.status = res.status;
  if (res.status === 'owCapped') {
    pill.textContent = t.statusOwCapped.replace('{cap}', 'S$' + fmtNum(res.owCeiling));
  } else if (res.status === 'awCapped') {
    pill.textContent = t.statusAwCapped;
  } else if (res.status === 'bothCapped') {
    pill.textContent = t.statusBothCapped;
  } else if (res.status === 'lowWage') {
    pill.textContent = t.statusLowWage;
  } else {
    pill.textContent = t.statusWithin;
  }

  // Hero numbers
  el('takeHomeValue').textContent = fmtSgd(res.takeHomeMonthly);
  el('heroSub').textContent = t.heroSub
    .replace('{ee}', 'S$' + fmtNum(res.monthly.employeeCpf))
    .replace('{er}', 'S$' + fmtNum(res.monthly.employerCpf));
  el('totalCpfValue').textContent = fmtSgd(res.monthly.totalCpf);
  el('totalCpfMeta').textContent = t.totalCpfMeta
    .replace('{pct}', (res.bandRule.total * 100).toFixed(1).replace(/\.0$/, ''))
    .replace('{elig}', 'S$' + fmtNum(res.eligibleOW));

  // Monthly split
  const isRa = res.bandRule.account === 'RA';
  el('retLabel').textContent = isRa ? t.raLabel : t.saLabel;
  el('raNote').hidden = !(isRa && state.frsMet);

  const tot = res.monthly.totalCpf;
  const pctOf = val => tot > 0 ? ((val / tot) * 100).toFixed(1) + '%' : '0%';
  el('splitOaVal').textContent = fmtSplit(res.monthly.oa);
  el('splitOaPct').textContent = pctOf(res.monthly.oa);
  el('splitSaVal').textContent = fmtSplit(res.monthly.saRa);
  el('splitSaPct').textContent = pctOf(res.monthly.saRa);
  el('splitMaVal').textContent = fmtSplit(res.monthly.ma);
  el('splitMaPct').textContent = pctOf(res.monthly.ma);
  renderSplitBar(res);

  renderControlStates();

  // Inputs sync (preserve phase6 SG-CPF-SPLIT-P1-001 anchored slider step)
  const owInput = el('owInput');
  if (document.activeElement !== owInput) owInput.value = String(state.monthlyOW);
  syncAmountRange(el('owRange'), state.monthlyOW, 1000, 15000, 100);
  el('owNote').textContent = res.excessOW > 0
    ? t.owSubExempt.replace('{excess}', 'S$' + fmtNum(res.excessOW))
    : t.owSubFull;

  const awInput = el('awInput');
  if (document.activeElement !== awInput) awInput.value = String(state.annualBonus);
  el('awRange').value = String(Math.min(60000, Math.max(0, state.annualBonus)));
  el('awNote').textContent = t.awSubCap.replace('{cap}', 'S$' + fmtNum(res.awCeiling));

  // Annual ceiling card
  el('bdAnnualOw').textContent = fmtSgd(res.annualEligibleOW);
  el('bdAwCap').textContent = fmtSgd(res.awCeiling);
  el('bdEligAw').textContent = fmtSgd(res.eligibleAW);
  el('bdAnnualCpf').textContent = fmtSgd(res.annualTotalCpf);
  el('annualSplitLine').textContent = t.annualSplitLine
    .replace('{oa}', fmtSgd(res.annualOa))
    .replace('{retLabel}', isRa ? 'RA' : 'SA')
    .replace('{saRa}', fmtSgd(res.annualSaRa))
    .replace('{ma}', fmtSgd(res.annualMa))
    .replace('{net}', fmtSgd(res.annualTakeHome));
  renderCeilingBar(res);
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, year: btn.dataset.year });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-age]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, ageBand: btn.dataset.age });
    saveState();
    render();
  };
}

el('frsBtn').onclick = () => {
  state = normalizeConfig({ ...state, frsMet: !state.frsMet });
  saveState();
  render();
};

function updateOw(next) {
  const nextStr = String(next);
  drafts.monthlyOW = nextStr;
  const check = evaluate({ ...state, monthlyOW: nextStr, annualBonus: drafts.annualBonus });
  if (check.ok) {
    state = normalizeConfig({ ...state, monthlyOW: Number(nextStr) });
    saveState();
  }
  render();
}

el('owDown').onclick = () => updateOw(Math.max(0, state.monthlyOW - 500));
el('owUp').onclick = () => updateOw(Math.min(50000, state.monthlyOW + 500));
el('owInput').oninput = () => updateOw(el('owInput').value);
el('owInput').onblur = () => {
  if (!evaluate({ ...state, monthlyOW: drafts.monthlyOW, annualBonus: drafts.annualBonus }).ok) return;
  drafts.monthlyOW = String(state.monthlyOW);
  el('owInput').value = drafts.monthlyOW;
};
el('owRange').oninput = () => updateOw(Number(el('owRange').value));

function updateAw(next) {
  const nextStr = String(next);
  drafts.annualBonus = nextStr;
  const check = evaluate({ ...state, monthlyOW: drafts.monthlyOW, annualBonus: nextStr });
  if (check.ok) {
    state = normalizeConfig({ ...state, annualBonus: Number(nextStr) });
    saveState();
  }
  render();
}

el('awDown').onclick = () => updateAw(Math.max(0, state.annualBonus - 1000));
el('awUp').onclick = () => updateAw(Math.min(300000, state.annualBonus + 1000));
el('awInput').oninput = () => updateAw(el('awInput').value);
el('awInput').onblur = () => {
  if (!evaluate({ ...state, monthlyOW: drafts.monthlyOW, annualBonus: drafts.annualBonus }).ok) return;
  drafts.annualBonus = String(state.annualBonus);
  el('awInput').value = drafts.annualBonus;
};
el('awRange').oninput = () => updateAw(Number(el('awRange').value));

el('copySummary').onclick = async () => {
  if (!evaluate({ ...state, monthlyOW: drafts.monthlyOW, annualBonus: drafts.annualBonus }).ok) return;
  const code = currentLang();
  const t = messages[code];
  const res = computeCpfSplit(state);
  const ageLabel = t['age_' + state.ageBand];
  const retLabel = res.bandRule.account;
  const text = t.summaryTemplate
    .replace('{year}', state.year)
    .replace('{age}', ageLabel)
    .replace('{ow}', fmtNum(state.monthlyOW))
    .replace('{eligOw}', fmtNum(res.eligibleOW))
    .replace('{takeHome}', fmtNum(res.takeHomeMonthly))
    .replace('{ee}', fmtNum(res.monthly.employeeCpf))
    .replace('{eePct}', (res.bandRule.ee * 100).toFixed(1).replace(/\.0$/, ''))
    .replace('{er}', fmtNum(res.monthly.employerCpf))
    .replace('{erPct}', (res.bandRule.er * 100).toFixed(1).replace(/\.0$/, ''))
    .replace('{tot}', fmtNum(res.monthly.totalCpf))
    .replace('{oa}', res.monthly.oa.toFixed(2).replace(/\.00$/, ''))
    .replace('{retLabel}', retLabel)
    .replace('{saRa}', res.monthly.saRa.toFixed(2).replace(/\.00$/, ''))
    .replace('{ma}', res.monthly.ma.toFixed(2).replace(/\.00$/, ''))
    .replace('{aw}', fmtNum(state.annualBonus))
    .replace('{eligAw}', fmtNum(res.eligibleAW))
    .replace('{awCap}', fmtNum(res.awCeiling))
    .replace('{annCpf}', fmtNum(res.annualTotalCpf));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  preserveProtectedV2 = false;
  state = normalizeConfig(DEFAULT_STATE);
  drafts = { monthlyOW: String(state.monthlyOW), annualBonus: String(state.annualBonus) };
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  drafts = { monthlyOW: String(state.monthlyOW), annualBonus: String(state.annualBonus) };
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}
