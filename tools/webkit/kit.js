/* Serves the app, seeds a made-up record and opens a phone-sized page. Nothing off 127.0.0.1 is ever reached.
   env BROWSER=chromium|webkit, APP=<folder to serve>, TOOLS=<folder holding node_modules/playwright-core> */
const fs = require('fs'), http = require('http'), path = require('path');
const APP = path.resolve(process.env.APP || path.join(__dirname, '..', 'app'));
const TOOLS = [process.env.TOOLS, APP, process.cwd(), '/home/user/niko-999.github.io'].filter(Boolean);
let core = null;
for (const t of TOOLS) { try { core = require(path.join(path.resolve(t), 'node_modules/playwright-core')); break; } catch (e) {} }
if (!core) core = require('playwright-core');
const BR = process.env.BROWSER || 'chromium';
function exe() {
  if (BR !== 'chromium') return undefined;
  if (process.env.CHROME) return process.env.CHROME;
  for (const t of TOOLS) { const f = path.join(path.resolve(t), 'tests/lib.js'); if (fs.existsSync(f) && fs.existsSync(path.join(path.resolve(t), 'node_modules/playwright-core'))) { try { const c = require(f).chrome(); if (c) return c; } catch (e) {} } }
  return undefined;
}
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { let f = path.join(APP, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });

/* the clock starts at a fixed evening and RUNS, because the app times double taps and double opens by it */
function init(o) {
  const RD = Date, t0 = RD.now(), base = new RD(2026, 11, 22, o.hour || 18, 40).getTime();
  const now = () => base + (RD.now() - t0);
  window.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } };
  if (o.first) return;
  localStorage.setItem('fuel2.asked.v1', '1'); localStorage.setItem('fuel2.mode.v1', o.mode); localStorage.removeItem('fuel2.frshow.v1');
  if (!localStorage.getItem('fuel2.cel.v1')) localStorage.setItem('fuel2.cel.v1', '100000');
}
/* what the App Store app hands the page; every call answers and nothing leaves */
function native() {
  window.__calls = [];
  const P = { setSnapshot: async () => {}, caps: async () => ({ group: false }), readText: async () => ({ lines: [] }), scanLabel: async () => ({ cancelled: true }), tap: async () => {}, setIcon: async () => ({ ok: true }), addListener: () => ({ remove() {} }),
    hear: async () => { window.__calls.push('hear'); return new Promise(() => {}); }, hearStop: async () => ({ text: '' }), hearCan: async () => ({ ok: true }) };
  const L = { checkPermissions: async () => ({ display: 'granted' }), requestPermissions: async () => ({ display: 'granted' }), schedule: async () => ({}), cancel: async () => ({}), getPending: async () => ({ notifications: [] }), addListener: () => ({ remove() {} }) };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { FuelWidgets: P, LocalNotifications: L } };
}
/* the store pictures' own record */
function baseSeed() {
  const f = path.join(APP, 'fuel2-ios/screenshots.js'), s = fs.readFileSync(f, 'utf8');
  return s.slice(s.indexOf('function seed()'), s.indexOf('(async () =>')).trim();
}
/* the longest realistic content on top of it */
function rich(o) {
  const L = 'Woolworths RSPCA approved chicken breast fillets skinless';
  const f = (id) => fuBaseFood(BASE.find((b) => b[0] === id));
  const own = (n, br, p, c, ff, k, bc) => fuCleanFood({ id: fuId(), n, br, bc: bc || undefined, per: { g: 100, p, c, f: ff, k }, sv: [{ n: '100 g', m: 1 }, { n: '1 serving · 150 g', m: 1.5 }], src: 'mine' });
  const t = tk(), d = S.log[t];
  const e = (m, fd, g) => ({ id: fuId() + Math.random().toString(36).slice(2, 6), m, fd, sn: '1 g', sm: .01, q: g, t: Date.now() });
  const long = own(L, 'Woolworths Macro Wholefoods Market', 23.4, .5, 2.1, 115), zero = own('Creatine monohydrate powder', 'Bulk Nutrients', 0, 0, 0, 0), big = own('Mixed nuts, roasted and salted, family share bag', 'Coles', 20, 15, 52, 620);
  S.mine = [long, zero, big].filter(Boolean); S.recent = S.mine.concat(S.recent);
  d.e.push(e('l', long, 350)); if (zero) d.e.push(e('l', zero, 5)); d.e.push(e('l', big, 40));
  ['banana', 'milk', 'whey', 'egg', 'oats', 'broc', 'potato'].forEach((id) => { if (BASE.find((b) => b[0] === id)) d.e.push(e('s', f(id), 90)); });
  const y = ymd(addDays(today(), -2)); S.log[y].e.push(e('d', big, 1900));
  S.recipes = [{ id: 'rA', n: 'Slow cooked lamb shoulder with rosemary potatoes and peas', sv: 6, items: [{ fd: long, sn: '1 g', sm: .01, q: 900 }, { fd: big, sn: '1 g', sm: .01, q: 60 }, { fd: f('rice'), sn: '1 g', sm: .01, q: 400 }] }, { id: 'rB', n: 'Dal', sv: 4, items: [{ fd: f('rice'), sn: '1 g', sm: .01, q: 400 }] }].map((r) => fuCleanRecipe(r)).filter(Boolean);
  S.meals.push(fuCleanMeal({ id: 'mL', n: 'Big Saturday breakfast at home with the whole family round', m: 'b', items: [{ fd: long, sn: '1 g', sm: .01, q: 200 }, { fd: f('oats'), sn: '1 g', sm: .01, q: 80 }] }));
  S.pan = [{ bc: '9311111111112', n: 'Crunchy peanut butter with roasted unsalted nuts', k: 624, p: 25, c: 12, f: 51, d: t }, { bc: '9300000000007', n: 'Oat milk', k: 45, p: 1, c: 6, f: 1.8, ml: true, d: y }];
  S.cheat = [y];
  if (o && o.un) Object.assign(S.un, o.un);
  if (o && o.nolift) S.lift = null;
  if (o && o.empty) { S.log = {}; S.recipes = []; S.meals = []; S.pan = []; S.recent = []; S.mine = []; S.wlog = {}; }
  S.ai = !!(o && o.ai);
  fuSaveNow();
}
const VP = { p: { width: 390, height: 844 }, s: { width: 320, height: 568 }, l: { width: 430, height: 932 } };
let browser = null;
async function launch() { if (!browser) browser = await core[BR].launch({ executablePath: exe(), args: BR === 'chromium' ? ['--no-sandbox', '--disable-background-networking', '--disable-component-update'] : [] }); return browser; }
/* o: mode, vp ('p','s','l' or a size), native, reduce, seed ({un, nolift, empty, ai} or false), first (a phone that has never opened it), look (localStorage keys), stub(route) */
async function open(o) {
  await new Promise((r) => srv.listening ? r() : srv.listen(0, '127.0.0.1', r));
  const B = 'http://127.0.0.1:' + srv.address().port, b = await launch(), errs = [], off = [];
  const c = await b.newContext({ viewport: typeof o.vp === 'object' ? o.vp : VP[o.vp || 'p'], deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-AU', colorScheme: o.mode || 'dark', reducedMotion: o.reduce ? 'reduce' : 'no-preference' });
  await c.route((u) => !u.href.startsWith(B) && !/^(data|blob):/.test(u.href), (r) => { off.push(r.request().url().slice(0, 90)); if (o.stub && o.stub(r)) return; return r.abort(); });
  await c.addInitScript(init, { mode: o.mode || 'dark', first: !!o.first, hour: o.hour });
  if (o.look) await c.addInitScript((k) => { Object.keys(k).forEach((x) => localStorage.setItem(x, k[x])); }, o.look);
  if (o.native) await c.addInitScript(native);
  const p = await c.newPage(); p.setDefaultTimeout(5000);
  p.on('pageerror', (e) => errs.push('pageerror ' + e.message.slice(0, 200)));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::|due to access control|Load failed/i.test(m.text())) errs.push('console ' + m.text().slice(0, 200)); });
  await p.goto(B + '/fuel2/');
  if (!o.first && o.seed !== false) { await p.evaluate(`(${baseSeed()})()`); await p.evaluate(rich, o.seed || {}); await p.reload(); await p.waitForTimeout(500); }
  p.__errs = errs; p.__off = off; p.__ctx = c;
  return p;
}
exports.open = open; exports.VP = VP; exports.BR = BR;
exports.close = async () => { if (browser) await browser.close(); browser = null; srv.close(); };
