import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class SG-only en + zh-CN languages, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'zh-CN']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) {
      assert.ok(t[field]?.trim(), lang + ' ' + field);
      if (field !== 'summaryTemplate') {
        assert.doesNotMatch(t[field], /S\$\{/, lang + ' ' + field + ' has double S prefix before placeholder');
      }
    }
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['zh-SG', 'en-SG']), 'zh-CN');
  assert.equal(detectLanguage(['zh-CN', 'en']), 'zh-CN');
  assert.equal(detectLanguage(['zh-Hans-HK', 'en']), 'zh-CN');
  assert.equal(detectLanguage(['zh-TW', 'zh-CN']), 'en');
  assert.equal(detectLanguage(['zh-Hant', 'zh-CN']), 'en');
  assert.equal(detectLanguage(['ms-SG', 'zh-CN']), 'en');
  assert.equal(detectLanguage(['en-SG', 'zh-CN']), 'en');
  assert.equal(detectLanguage([], 'zh-SG'), 'zh-CN');
});

test('CPF calculation engine accuracy across 2025/2026 ceilings, age bands & OA/SA/MA/RA split', () => {
  // 2026 <=35 at $7,500 OW + $15,000 AW: OW below $8,000 cap, annual OW = $90,000, AW cap = $12,000
  const r26 = calc.computeCpfSplit({ year: '2026', ageBand: 'le35', monthlyOW: 7500, annualBonus: 15000 });
  assert.equal(r26.owCeiling, 8000);
  assert.equal(r26.eligibleOW, 7500);
  assert.equal(r26.monthly.employeeCpf, 1500);
  assert.equal(r26.monthly.employerCpf, 1275);
  assert.equal(r26.monthly.totalCpf, 2775);
  assert.equal(r26.takeHomeMonthly, 6000);
  assert.equal(r26.awCeiling, 12000);
  assert.equal(r26.eligibleAW, 12000);
  assert.equal(r26.excessAW, 3000);
  assert.equal(Math.round((r26.monthly.oa + r26.monthly.saRa + r26.monthly.ma) * 100) / 100, 2775);

  // 2025 <=35 at $7,500 OW: hits $7,400 OW ceiling ($100 exempt)
  const r25 = calc.computeCpfSplit({ year: '2025', ageBand: 'le35', monthlyOW: 7500, annualBonus: 15000 });
  assert.equal(r25.owCeiling, 7400);
  assert.equal(r25.eligibleOW, 7400);
  assert.equal(r25.excessOW, 100);
  assert.equal(r25.monthly.totalCpf, 2738);
  assert.equal(r25.awCeiling, 102000 - 7400 * 12);

  // Senior rate step-up 2025 vs 2026 for 56-60 & 61-65 (SA closed -> RA)
  const sr25 = calc.computeCpfSplit({ year: '2025', ageBand: '56to60', monthlyOW: 5000, annualBonus: 0 });
  const sr26 = calc.computeCpfSplit({ year: '2026', ageBand: '56to60', monthlyOW: 5000, annualBonus: 0 });
  assert.equal(sr25.bandRule.account, 'RA');
  assert.equal(sr25.monthly.employeeCpf, 850); // 17%
  assert.equal(sr25.monthly.employerCpf, 775); // 15.5%
  assert.equal(sr26.monthly.employeeCpf, 900); // 18%
  assert.equal(sr26.monthly.employerCpf, 800); // 16%
  assert.ok(sr26.monthly.saRa > 0);

  // FRS met redirects RA slice to OA
  const srFrs = calc.computeCpfSplit({ year: '2026', ageBand: '56to60', monthlyOW: 5000, annualBonus: 0, frsMet: true });
  assert.equal(srFrs.monthly.saRa, 0);
  assert.equal(Math.round((srFrs.monthly.oa + srFrs.monthly.ma) * 100) / 100, srFrs.monthly.totalCpf);

  // >70 band & $0 boundary
  const gt70 = calc.computeCpfSplit({ year: '2026', ageBand: 'gt70', monthlyOW: 4000, annualBonus: 0 });
  assert.equal(gt70.monthly.employeeCpf, 200); // 5%
  assert.equal(gt70.monthly.employerCpf, 300); // 7.5%
  const zero = calc.computeCpfSplit({ year: '2026', ageBand: 'le35', monthlyOW: 0, annualBonus: 0 });
  assert.equal(zero.monthly.totalCpf, 0);
  assert.equal(zero.awCeiling, 102000);
});

test('one portable file with same version, dual links inside dialog, and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=sg-cpf-split&amp;lang=en"/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="share"[\s\S]*?<\/dialog>/);
  const outsideDialog = read('index.html').replace(/<dialog\b[\s\S]*?<\/dialog>/, '');
  assert.doesNotMatch(outsideDialog, /id="moreApps"|id="share"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = { documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), { document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ } });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'sg-cpf-split');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=zh-SG'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/sg-cpf-split/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=zh-CN&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/sg-cpf-split/');
    assert.equal(u.searchParams.get('t'), 'sg-cpf-split');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///sg-cpf-split/index.html', 'http://localhost/sg-cpf-split/',
    'https://example.org/sg-cpf-split/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:sg-cpf-split:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('calculator-kit LAW_META, reviewDue notice, exact IEEE-754 fixes, retraction & v1->v2 migration', () => {
  assert.equal(calc.LAW_META.region, 'SG');
  assert.equal(calc.LAW_META.taxYear, 2026);
  assert.equal(calc.LAW_META.effectiveFrom, '2026-01-01');
  assert.equal(calc.LAW_META.reviewDue, '2027-01-01');
  assert.equal(calc.checkReviewDue(new Date('2026-12-31T15:59:59Z')).due, false);
  assert.equal(calc.checkReviewDue(new Date('2027-01-01T00:00:00Z')).due, false);
  assert.equal(calc.checkReviewDue(new Date('2027-01-02T00:00:00Z')).due, true);

  // Strict retraction on invalid inputs & out-of-window evaluationDate
  for (const bad of ['', '-1', '12.5', '1,00', '50001']) {
    const r = calc.evaluate({ year: '2026', ageBand: 'le35', monthlyOW: bad, annualBonus: '0', frsMet: false });
    assert.equal(r.ok, false, `expected reject for monthlyOW=${JSON.stringify(bad)}`);
  }
  assert.equal(calc.evaluate({ year: '2026', ageBand: 'le35', monthlyOW: '6000', annualBonus: '300001', frsMet: false }).ok, false);
  assert.equal(calc.evaluate({ year: '2026', ageBand: 'le35', monthlyOW: '6000', annualBonus: '0', frsMet: false }, { evaluationDate: '2027-01-01' }).ok, false);

  // Exact IEEE-754 fixes verified against CPF Board rounding rules
  const fixHalfDollar = calc.computeCpfSplit({ year: '2025', ageBand: '61to65', monthlyOW: 4300, annualBonus: 0 });
  assert.equal(fixHalfDollar.monthly.totalCpf, 1011);
  assert.equal(fixHalfDollar.monthly.employeeCpf, 494);
  assert.equal(fixHalfDollar.monthly.employerCpf, 517);

  const fixLowWage = calc.computeCpfSplit({ year: '2026', ageBand: '66to70', monthlyOW: 620, annualBonus: 0 });
  assert.equal(fixLowWage.monthly.employeeCpf, 27);
  assert.equal(fixLowWage.monthly.totalCpf, 83);

  const fixHalfCent = calc.computeCpfSplit({ year: '2026', ageBand: 'le35', monthlyOW: 1215, annualBonus: 0 });
  assert.equal(fixHalfCent.monthly.ma, 97.29);
  assert.equal(fixHalfCent.monthly.saRa, 72.95);
  assert.equal(fixHalfCent.monthly.oa, 279.76);

  // Non-destructive v1 -> v2 migration + lossless rollback projection + corrupt/future preservation
  const makeMem = init => {
    const m = new Map(Object.entries(init));
    return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
  };
  const v1Sample = { schemaVersion: 1, year: '2025', ageBand: '56to60', monthlyOW: 7200, annualBonus: 8000, frsMet: true };
  const s1 = makeMem({ [calc.STORAGE_KEYS.stateV1]: JSON.stringify(v1Sample) });
  const m1 = calc.loadMigratedState(s1);
  assert.equal(m1.status, 'migrated');
  assert.deepEqual(m1.state, { year: '2025', ageBand: '56to60', monthlyOW: 7200, annualBonus: 8000, frsMet: true });
  assert.deepEqual(JSON.parse(s1.getItem(calc.STORAGE_KEYS.stateV1)), v1Sample);
  const proj = calc.projectV2ToV1(JSON.parse(s1.getItem(calc.STORAGE_KEYS.stateV2)));
  assert.equal(proj.lossless, true);
  assert.deepEqual(proj.v1State, v1Sample);

  const sBad = makeMem({ [calc.STORAGE_KEYS.stateV2]: '{bad' });
  assert.equal(calc.loadMigratedState(sBad).status, 'corrupt-v2-preserved');
  assert.equal(sBad.getItem(calc.STORAGE_KEYS.stateV2), '{bad');

  const sFut = makeMem({ [calc.STORAGE_KEYS.stateV2]: JSON.stringify({ ...v1Sample, schemaVersion: 99 }) });
  assert.equal(calc.loadMigratedState(sFut).status, 'unsupported-future-schema-preserved');
  assert.equal(JSON.parse(sFut.getItem(calc.STORAGE_KEYS.stateV2)).schemaVersion, 99);
});
