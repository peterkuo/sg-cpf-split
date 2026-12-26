'use strict';

const el = id => document.getElementById(id);
const storageKey = 'sg-cpf-split.language';
const stateKey = 'sg-cpf-split.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  year: '2026',
  ageBand: 'le35',
  monthlyOW: 7500,
  annualBonus: 15000,
  frsMet: false
});

let state = loadState();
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

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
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
  const total = res.monthly.totalCpf;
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
  const cap = res.annualCeiling;
  const scaleMax = Math.max(cap * 1.15, res.annualGross, cap);
  const xOf = amt => padX + (Math.min(scaleMax, Math.max(0, amt)) / scaleMax) * trackW;

  const nodes = [];
  // Track background
  nodes.push(svgEl('rect', { x: padX, y: barY, width: trackW, height: barH, rx: 6, fill: '#ebe8dd' }));

  const owW = Math.max(0, xOf(res.annualEligibleOW) - padX);
  const awStart = padX + owW;
  const awW = Math.max(0, xOf(res.annualEligibleOW + res.eligibleAW) - awStart);
  const exStart = awStart + awW;
  const exW = Math.max(0, xOf(res.annualGross) - exStart);

  if (owW > 0.5) nodes.push(svgEl('rect', { x: padX, y: barY, width: owW, height: barH, fill: '#2f5746' }));
  if (awW > 0.5) nodes.push(svgEl('rect', { x: awStart, y: barY, width: awW, height: barH, fill: '#b57c2e' }));
  if (exW > 0.5) nodes.push(svgEl('rect', { x: exStart, y: barY, width: exW, height: barH, fill: '#c6c3b6' }));

  // $102,000 cap vertical marker
  const capX = xOf(cap);
  nodes.push(svgEl('line', {
    x1: capX, y1: 12, x2: capX, y2: barY + barH + 10,
    stroke: '#252f28', 'stroke-width': 2, 'stroke-dasharray': '3 2'
  }));
  nodes.push(svgEl('text', {
    x: Math.min(W - padX - 4, capX), y: 10,
    'text-anchor': capX > W * 0.72 ? 'end' : 'middle',
    fill: '#252f28', 'font-size': 11, 'font-weight': 700
  }, 'S$102,000 cap'));

  // Bottom scale labels
  nodes.push(svgEl('text', { x: padX, y: 69, 'text-anchor': 'start', fill: '#5b665e', 'font-size': 11 }, 'S$0'));
  nodes.push(svgEl('text', {
    x: W - padX, y: 69, 'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
  }, fmtSgd(res.annualGross) + ' gross'));

  svg.replaceChildren(...nodes);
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

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = computeCpfSplit(state);
  state = res.config;

  // Status pill
  const pill = el('statusPill');
  pill.dataset.status = res.status;
  if (res.status === 'owCapped') {
    pill.textContent = t.statusOwCapped.replace('${cap}', 'S$' + fmtNum(res.owCeiling));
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
    .replace('${ee}', 'S$' + fmtNum(res.monthly.employeeCpf))
    .replace('${er}', 'S$' + fmtNum(res.monthly.employerCpf));
  el('totalCpfValue').textContent = fmtSgd(res.monthly.totalCpf);
  el('totalCpfMeta').textContent = t.totalCpfMeta
    .replace('{pct}', (res.bandRule.total * 100).toFixed(1).replace(/\.0$/, ''))
    .replace('${elig}', 'S$' + fmtNum(res.eligibleOW));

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

  // Controls active state & age band rates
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

  // Inputs sync
  const owInput = el('owInput');
  if (document.activeElement !== owInput) owInput.value = String(state.monthlyOW);
  el('owRange').value = String(Math.min(15000, Math.max(1000, state.monthlyOW)));
  el('owNote').textContent = res.excessOW > 0
    ? t.owSubExempt.replace('${excess}', 'S$' + fmtNum(res.excessOW))
    : t.owSubFull;

  const awInput = el('awInput');
  if (document.activeElement !== awInput) awInput.value = String(state.annualBonus);
  el('awRange').value = String(Math.min(60000, Math.max(0, state.annualBonus)));
  el('awNote').textContent = t.awSubCap.replace('${cap}', 'S$' + fmtNum(res.awCeiling));

  // Annual ceiling card
  el('bdAnnualOw').textContent = fmtSgd(res.annualEligibleOW);
  el('bdAwCap').textContent = fmtSgd(res.awCeiling);
  el('bdEligAw').textContent = fmtSgd(res.eligibleAW);
  el('bdAnnualCpf').textContent = fmtSgd(res.annualTotalCpf);
  el('annualSplitLine').textContent = t.annualSplitLine
    .replace('${oa}', fmtSgd(res.annualOa))
    .replace('{retLabel}', isRa ? 'RA' : 'SA')
    .replace('${saRa}', fmtSgd(res.annualSaRa))
    .replace('${ma}', fmtSgd(res.annualMa))
    .replace('${net}', fmtSgd(res.annualTakeHome));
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
  state = normalizeConfig({ ...state, monthlyOW: next });
  saveState();
  render();
}

el('owDown').onclick = () => updateOw(Math.max(0, state.monthlyOW - 500));
el('owUp').onclick = () => updateOw(Math.min(50000, state.monthlyOW + 500));
el('owInput').oninput = () => {
  const v = Number(el('owInput').value);
  if (Number.isFinite(v) && v >= 0) updateOw(v);
};
el('owInput').onblur = () => { el('owInput').value = String(state.monthlyOW); };
el('owRange').oninput = () => updateOw(Number(el('owRange').value));

function updateAw(next) {
  state = normalizeConfig({ ...state, annualBonus: next });
  saveState();
  render();
}

el('awDown').onclick = () => updateAw(Math.max(0, state.annualBonus - 1000));
el('awUp').onclick = () => updateAw(Math.min(300000, state.annualBonus + 1000));
el('awInput').oninput = () => {
  const v = Number(el('awInput').value);
  if (Number.isFinite(v) && v >= 0) updateAw(v);
};
el('awInput').onblur = () => { el('awInput').value = String(state.annualBonus); };
el('awRange').oninput = () => updateAw(Number(el('awRange').value));

el('copySummary').onclick = async () => {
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
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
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
