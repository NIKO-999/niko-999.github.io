/* ═══════════════════════════════════════════════════════════════
   THE WORKER — one route, and it is not about a person.

   Runs the real `worker/index.js` in this process against a Map
   standing in for KV. No browser, no network, no Cloudflare account:
   a Worker is a function from a Request to a Response, and Node has
   had Request, Response and crypto.subtle for years.

   That is the whole reason this file exists rather than a note saying
   "deployed, seems fine". Every check below is on something whose
   failure is SILENT in production — an SSRF gate that lets a private
   host through, a feed scan that goes quadratic on a broken file, a
   cache key that never hits.

   IT WAS THE FRIENDS SERVER and most of this file went with them:
   claiming a code, a write key compared by hash, a thirty-day window,
   the profile clamps, the picture store and the leave route. What is
   left is the reason the worker survived — a podcast feed is XML
   without a CORS header, so a browser cannot read one — plus the CORS
   rule and the deployment config, which are about the worker itself
   rather than about what it serves.
   ═══════════════════════════════════════════════════════════════ */
const path = require('path');

let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('  ok  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? '\n      ' + extra : '')); }
};

const ORIGIN = 'https://niko-999.github.io';
const KEY = 'a'.repeat(32);


/* KV, near enough. get(k) returns text; get(k,'arrayBuffer') returns
   bytes; a missing key is null rather than a throw, which is the one
   behaviour the worker actually leans on. */
const kv = () => {
  const m = new Map(), md = new Map();
  return {
    m,
    async get(k, type) {
      if (!m.has(k)) return null;
      const v = m.get(k);
      if (type === 'arrayBuffer') return v;
      return typeof v === 'string' ? v : new TextDecoder().decode(new Uint8Array(v));
    },
    async put(k, v, o) { m.set(k, v); if (o && o.metadata) md.set(k, o.metadata); else md.delete(k); },
    async delete(k) { m.delete(k); },
    async list({ prefix, limit }) { return { keys: [...m.keys()].filter((k) => k.startsWith(prefix)).slice(0, limit || 1000).map((name) => (md.has(name) ? { name, metadata: md.get(name) } : { name })), list_complete: true }; },
  };
};

(async () => {
  const worker = (await import(
    'file://' + path.resolve(__dirname, '..', 'worker', 'index.js'))).default;

  let env = { SCHED: kv() };
  const hit = (method, p, opts = {}) => worker.fetch(new Request('https://w.dev' + p, {
    method,
    headers: {
      Origin: opts.origin || ORIGIN,
      ...(opts.key ? { Authorization: 'Bearer ' + opts.key } : {}),
      ...(opts.body !== undefined && !(opts.body instanceof Uint8Array)
        ? { 'Content-Type': 'application/json' } : {}),
    },
    body: opts.body === undefined ? undefined
      : (opts.body instanceof Uint8Array ? opts.body : JSON.stringify(opts.body)),
  }), env);

  /* ── the doors that are not there ──────────────────────────────
     Not an inventory of 404s for its own sake. Every one of these was
     a real route until friends went, and the way a removal like that
     half-happens is one of them being left behind — a write path with
     no caller is a write path anybody can still call. */
  let r;
  /* reading /v1/pod is a door that IS there: it was in this list and passed only on a machine that could not reach Apple's own list of shows */
  for (const [m, p] of [['POST', '/v1/claim'],
                        ['PUT', '/v1/pod/1200361736'], ['DELETE', '/v1/pod/1200361736'],
                        ['POST', '/v1/img'], ['GET', '/v1/img/abc123'],
                        ['GET', '/v1/friends'], ['GET', '/']]) {
    r = await hit(m, p, { key: KEY });
    ok('there is no ' + m + ' ' + p, r.status === 404, 'got ' + r.status);
  }

  /* ── CORS ──────────────────────────────────────────────────── */
  r = await hit('OPTIONS', '/v1/pod/1200361736');
  ok('a preflight is answered', r.status === 200, 'got ' + r.status);
  ok('...for the app itself',
    r.headers.get('Access-Control-Allow-Origin') === ORIGIN,
    r.headers.get('Access-Control-Allow-Origin'));
  r = await hit('GET', '/v1/pod/1200361736', { origin: 'https://evil.example' });
  const allow = r.headers.get('Access-Control-Allow-Origin');
  ok('a stranger is never answered with * — this holds photographs',
    allow !== '*' && allow !== 'https://evil.example', allow);

  /* A loopback on ANY port, because the port is not the boundary and
     pinning three of them shut this app's own suite out: the runner
     finds a free port at run time, so it can never be on a list
     written in advance. That surfaced as "could not reach that
     address" — a CORS rejection wearing a network error. */
  for (const o of ['http://127.0.0.1:8902', 'http://localhost:41235', 'http://[::1]:9']) {
    r = await hit('GET', '/v1/pod/1200361736', { origin: o });
    ok('a loopback origin is answered: ' + o,
      r.headers.get('Access-Control-Allow-Origin') === o,
      r.headers.get('Access-Control-Allow-Origin'));
  }
  for (const o of ['http://127.0.0.1.evil.example', 'https://127.0.0.1:8902',
                   'http://localhost.evil.example']) {
    r = await hit('GET', '/v1/pod/1200361736', { origin: o });
    ok('and something dressed as one is not: ' + o,
      r.headers.get('Access-Control-Allow-Origin') !== o,
      r.headers.get('Access-Control-Allow-Origin'));
  }
  /* THE iPHONE APP is served from its own shell's origin, and only that one */
  r = await hit('GET', '/v1/pod/1200361736', { origin: 'capacitor://localhost' });
  ok('the iPhone app\'s own origin is answered', r.headers.get('Access-Control-Allow-Origin') === 'capacitor://localhost', r.headers.get('Access-Control-Allow-Origin'));
  for (const o of ['capacitor://evil.example', 'ionic://localhost', 'capacitor://localhost.evil.example']) {
    r = await hit('GET', '/v1/pod/1200361736', { origin: o });
    ok('and nothing dressed as it is: ' + o, r.headers.get('Access-Control-Allow-Origin') !== o, r.headers.get('Access-Control-Allow-Origin'));
  }
  ok('the origin is varied on, so a cache cannot serve one to another',
    (r.headers.get('Vary') || '').includes('Origin'));

  /* ── the vault: a sealed record, and the worker never holds the key ──
     Everything here fails SILENTLY in production: a write accepted with
     no token overwrites somebody's year, and a stale write accepted
     throws a whole device's day away while both phones say "synced". */
  {
    const ID = '0123456789abcdef0123456789abcdef', TOK = 'f'.repeat(32), BAD = 'e'.repeat(32);
    const V = '/v1/vault/' + ID;
    r = await hit('GET', V);
    ok('a vault nobody has written is a 404', r.status === 404, r.status);
    r = await hit('PUT', V, { body: { iv: 'aaa', ct: 'bbb', base: 0 } });
    ok('a write with no token is refused', r.status === 401, r.status);
    r = await hit('PUT', V, { key: TOK, body: { iv: 'aaa', ct: 'bbb', base: 0 } });
    const w1 = await r.json();
    ok('the first write makes revision 1', r.status === 200 && w1.rev === 1, JSON.stringify(w1));
    r = await hit('GET', V);
    const g1 = await r.json();
    ok('a read hands back the ciphertext and its revision, never the token',
      g1.rev === 1 && g1.ct === 'bbb' && g1.iv === 'aaa' && !('wh' in g1) && !JSON.stringify(g1).includes(TOK), JSON.stringify(g1));
    const stored = env.SCHED.m.get('vault:' + ID);
    ok('the token is kept only as its hash', !stored.includes(TOK) && /"wh":"[0-9a-f]{64}"/.test(stored), stored.slice(0, 120));
    r = await hit('PUT', V, { key: BAD, body: { iv: 'x', ct: 'y', base: 1 } });
    ok('a write with the wrong token is refused', r.status === 403, r.status);
    r = await hit('DELETE', V, { key: BAD });
    ok('...and so is a delete', r.status === 403 && env.SCHED.m.has('vault:' + ID), r.status);
    r = await hit('PUT', V, { key: TOK, body: { iv: 'x', ct: 'stale', base: 0 } });
    const w409 = await r.json();
    ok('a write built on an old revision is a 409 naming the current one',
      r.status === 409 && w409.rev === 1 && (await (await hit('GET', V)).json()).ct === 'bbb', r.status + ' ' + JSON.stringify(w409));
    r = await hit('PUT', V, { key: TOK, body: { iv: 'x', ct: 'ccc', base: 1 } });
    ok('a write on the current revision moves it on', (await r.json()).rev === 2);
    r = await hit('PUT', V, { key: TOK, body: { iv: 'x', ct: 'z'.repeat(2 * 1024 * 1024 + 10), base: 2 } });
    ok('a vault is capped', r.status === 413 || r.status === 400, r.status);
    r = await hit('PUT', '/v1/vault/NOT-AN-ID', { key: TOK, body: { iv: 'x', ct: 'y', base: 0 } });
    ok('an id that is not 32 hex characters names nothing', r.status === 404, r.status);
    r = await hit('DELETE', V, { key: TOK });
    ok('the right token deletes it', r.status === 200 && !env.SCHED.m.has('vault:' + ID), r.status);
    r = await hit('OPTIONS', V);
    ok('a preflight allows the write and its token',
      /PUT/.test(r.headers.get('Access-Control-Allow-Methods')) && /Authorization/i.test(r.headers.get('Access-Control-Allow-Headers')),
      r.headers.get('Access-Control-Allow-Methods') + ' / ' + r.headers.get('Access-Control-Allow-Headers'));
  }

  /* ── a picture in a note: sealed on its own, under its vault ──
     Written with the vault's own token, capped, indexed so deleting the
     vault takes every picture with it, and never writable into a vault
     that does not exist — the token can only be checked against one. */
  {
    const ID = '1123456789abcdef0123456789abcdef', TOK = 'f'.repeat(32), BAD = 'e'.repeat(32);
    const V = '/v1/vault/' + ID, P = V + '/p/pbabc12';
    r = await hit('PUT', P, { key: TOK, body: { iv: 'i', ct: 'c' } });
    ok('a picture cannot be written into a vault that does not exist', r.status === 404, r.status);
    await hit('PUT', V, { key: TOK, body: { iv: 'aaa', ct: 'bbb', base: 0 } });
    r = await hit('PUT', P, { body: { iv: 'i', ct: 'c' } });
    ok('a picture with no token is refused', r.status === 401, r.status);
    r = await hit('PUT', P, { key: BAD, body: { iv: 'i', ct: 'c' } });
    ok('a picture with the wrong token is refused', r.status === 403 && !env.SCHED.m.has('vpic:' + ID + ':pbabc12'), r.status);
    r = await hit('PUT', P, { key: TOK, body: { iv: 'i', ct: 'sealedbytes' } });
    ok('the vault\'s own token writes a picture', r.status === 200, r.status);
    r = await hit('GET', P);
    const gp = await r.json();
    ok('a read hands the sealed picture back', r.status === 200 && gp.ct === 'sealedbytes' && gp.iv === 'i', JSON.stringify(gp));
    r = await hit('GET', V + '/p/pnothere');
    ok('a picture nobody wrote is a 404', r.status === 404, r.status);
    r = await hit('PUT', V + '/p/NOT_A_KEY', { key: TOK, body: { iv: 'i', ct: 'c' } });
    ok('a key that is not a picture key names nothing', r.status === 404, r.status);
    r = await hit('PUT', V + '/p/pbig', { key: TOK, body: { iv: 'i', ct: 'z'.repeat(1536 * 1024 + 10) } });
    ok('a picture is capped', (r.status === 413 || r.status === 400) && !env.SCHED.m.has('vpic:' + ID + ':pbig'), r.status);
    await hit('PUT', V + '/p/pbtwo', { key: TOK, body: { iv: 'i', ct: 'c2' } });
    r = await hit('DELETE', V + '/p/pbtwo', { key: TOK });
    ok('the token deletes one picture and the index forgets it',
      r.status === 200 && !env.SCHED.m.has('vpic:' + ID + ':pbtwo') && JSON.parse(env.SCHED.m.get('vpix:' + ID)).join() === 'pbabc12', env.SCHED.m.get('vpix:' + ID));
    env.SCHED.m.set('vpix:' + ID, JSON.stringify(Array.from({ length: 400 }, (_, i) => 'px' + i)));
    r = await hit('PUT', V + '/p/pbfull', { key: TOK, body: { iv: 'i', ct: 'c' } });
    ok('a vault holds only so many pictures', r.status === 413 && !env.SCHED.m.has('vpic:' + ID + ':pbfull'), r.status);
    env.SCHED.m.set('vpix:' + ID, JSON.stringify(['pbabc12']));
    r = await hit('DELETE', V, { key: TOK });
    ok('deleting the vault takes its pictures with it',
      r.status === 200 && ![...env.SCHED.m.keys()].some((k) => k.includes(ID)), [...env.SCHED.m.keys()]);
  }

  /* ── push: reminders sent at the minute, without being read ──
     The phone hands over a push endpoint and a queue of messages it has
     already sealed with its own push keys. Everything here fails
     silently in production: an endpoint that is any URL is an SSRF, a
     timer that sends early or twice is a phone buzzing wrongly, and a
     subscription the service says is gone must stop costing a read. */
  {
    const ID = '1123456789abcdef0123456789abcdef', TOK = 'd'.repeat(32), BAD = 'c'.repeat(32);
    const P = '/v1/push/' + ID, EP = 'https://web.push.apple.com/QXYZ';
    const T0 = Date.now() + 3600e3;
    const good = { ep: EP, q: [{ t: T0, b: 'AAAA' }, { t: T0 + 60e3, b: 'BBBB' }, { t: T0 + 864e5, b: 'CCCC' }] };

    r = await hit('GET', '/v1/push/key');
    const k1 = (await r.json()).key;
    r = await hit('GET', '/v1/push/key');
    const k2 = (await r.json()).key;
    ok('the worker hands out one public signing key, and the same one twice',
      /^[A-Za-z0-9_-]{87}$/.test(k1) && k1 === k2, k1 + ' / ' + k2);
    ok('and never the private half', !JSON.stringify(k1).includes('"d"') && !(await (await hit('GET', '/v1/push/key')).text()).includes('jwk'));

    r = await hit('PUT', P, { body: good });
    ok('a queue with no token is refused', r.status === 401, r.status);
    for (const ep of ['http://web.push.apple.com/x', 'https://169.254.169.254/latest', 'https://evil.example/push',
                      'https://web.push.apple.com.evil.example/x', 'https://web.push.apple.com:8443/x']) {
      r = await hit('PUT', P, { key: TOK, body: { ep, q: good.q } });
      ok('an endpoint that is not a push service is refused: ' + ep, r.status === 400 && !env.SCHED.m.has('push:' + ID), r.status);
    }
    r = await hit('PUT', P, { key: TOK, body: { ep: EP, q: Array.from({ length: 401 }, (_, i) => ({ t: T0 + i * 60e3, b: 'AAAA' })) } });
    ok('a queue is capped', r.status === 413, r.status);
    r = await hit('PUT', P, { key: TOK, body: { ep: EP, q: [{ t: T0, b: 'A'.repeat(1025) }] } });
    ok('and so is one message', r.status === 400, r.status);
    r = await hit('PUT', P, { key: TOK, body: { ep: EP, q: [{ t: T0, b: 'not base64!' }] } });
    ok('and a message is base64url or nothing', r.status === 400, r.status);

    r = await hit('PUT', P, { key: TOK, body: { ep: EP, q: good.q.concat([{ t: Date.now() - 3600e3, b: 'OLD0' }, { t: Date.now() + 30 * 864e5, b: 'FAR0' }]) } });
    const put = await r.json();
    const rec = JSON.parse(env.SCHED.m.get('push:' + ID));
    ok('a queue is stored, sorted, with times already gone and times too far ahead dropped',
      r.status === 200 && put.n === 3 && rec.q.map((x) => x.b).join() === 'AAAA,BBBB,CCCC', JSON.stringify(put) + ' ' + JSON.stringify(rec.q));
    ok('the token is kept only as its hash', !env.SCHED.m.get('push:' + ID).includes(TOK) && /^[0-9a-f]{64}$/.test(rec.wh));
    ok('and the index names when it is next due', JSON.parse(env.SCHED.m.get('push:ix'))[ID] === T0, env.SCHED.m.get('push:ix'));
    r = await hit('PUT', P, { key: BAD, body: good });
    ok('a queue with the wrong token is refused', r.status === 403, r.status);

    const real = globalThis.fetch, sent = [];
    let answer = 201;
    globalThis.fetch = async (u, o) => { sent.push({ u: String(u), o }); return new Response('', { status: answer }); };
    const tick = (t) => worker.scheduled({ scheduledTime: t }, env, { waitUntil() {} });

    await tick(T0 - 60e3);
    ok('a minute before, nothing is sent', sent.length === 0, sent.length);
    await tick(T0 + 1000);
    ok('at the minute, the one reminder due is sent, and only it', sent.length === 1 && sent[0].u === EP, JSON.stringify(sent.map((x) => x.u)));
    const h = sent[0].o.headers, body = new Uint8Array(sent[0].o.body);
    ok('as the sealed bytes the phone gave, marked aes128gcm with a lifetime',
      Buffer.from(body).toString('base64').replace(/=+$/, '') === 'AAAA' && h['Content-Encoding'] === 'aes128gcm' && +h.TTL > 0, JSON.stringify(h));
    const m = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(h.Authorization || '');
    const u8 = (t) => new Uint8Array(Buffer.from(t.replace(/-/g, '+').replace(/_/g, '/'), 'base64'));
    let verified = false, claims = {};
    if (m) {
      const pub = await crypto.subtle.importKey('raw', u8(m[4]), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      verified = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, u8(m[3]), new TextEncoder().encode(m[1] + '.' + m[2]));
      claims = JSON.parse(Buffer.from(u8(m[2])).toString());
    }
    ok('signed with the key the worker hands out, for the push service\'s own origin',
      !!m && m[4] === k1 && verified && claims.aud === 'https://web.push.apple.com' && claims.exp * 1000 > T0 && /^https:|^mailto:/.test(claims.sub), JSON.stringify({ m: !!m, verified, claims }));
    ok('and what was sent leaves the queue', JSON.parse(env.SCHED.m.get('push:' + ID)).q.map((x) => x.b).join() === 'BBBB,CCCC'
      && JSON.parse(env.SCHED.m.get('push:ix'))[ID] === T0 + 60e3);
    await tick(T0 + 1000);
    ok('a second tick in the same minute sends nothing twice', sent.length === 1, sent.length);

    /* A phone that was off for an hour must not get an hour of reminders
       at once, all of them late. */
    await tick(T0 + 60e3 + 11 * 60e3);
    ok('a reminder more than ten minutes late is dropped rather than sent', sent.length === 1
      && JSON.parse(env.SCHED.m.get('push:' + ID)).q.map((x) => x.b).join() === 'CCCC', sent.length);

    answer = 410;
    await tick(T0 + 864e5 + 1000);
    ok('a subscription the service says is gone is deleted, index and all',
      sent.length === 2 && !env.SCHED.m.has('push:' + ID) && !(ID in JSON.parse(env.SCHED.m.get('push:ix'))), sent.length);
    globalThis.fetch = real;

    await hit('PUT', P, { key: TOK, body: good });
    r = await hit('DELETE', P, { key: BAD });
    ok('a delete with the wrong token is refused', r.status === 403 && env.SCHED.m.has('push:' + ID), r.status);
    r = await hit('DELETE', P, { key: TOK });
    ok('the right token deletes the queue and its place in the index',
      r.status === 200 && !env.SCHED.m.has('push:' + ID) && !(ID in JSON.parse(env.SCHED.m.get('push:ix'))), r.status);
  }

  /* ── the deployment config, parsed rather than eyeballed ──
     wrangler.toml is the other half of this worker and nothing here
     used to look at it. It cost a real bug: `workers_dev = true` was
     written UNDER the [[kv_namespaces]] block, and in TOML every key
     after a table header belongs to that table until the next one — so
     it parsed as a property of the KV binding, where it means nothing
     and nothing complains. The file read correctly to a human and was
     wrong to the parser, which is the only kind of wrong worth a test.

     `binding` gets the same treatment for the same reason: index.js
     reads env.SCHED, and a rename here fails at request time on
     somebody's phone with no way to see why. */
  {
    const toml = require('fs').readFileSync(
      path.resolve(__dirname, '..', 'worker', 'wrangler.toml'), 'utf8');
    /* A five-line TOML reader: enough for a flat file of scalars and
       one array-of-tables, and it models the ONE rule the bug turned
       on — a key belongs to whatever header last opened. */
    const top = {}, tables = {};
    let where = top;
    for (const line of toml.split('\n')) {
      const s = line.replace(/#.*$/, '').trim();
      if (!s) continue;
      const tbl = s.match(/^\[\[?([a-z_]+)\]\]?$/);
      if (tbl) { where = tables[tbl[1]] = tables[tbl[1]] || {}; continue; }
      const kv = s.match(/^([a-z_]+)\s*=\s*(.+)$/);
      if (kv) where[kv[1]] = kv[2].replace(/^"|"$/g, '');
    }
    ok('the worker is named, and named the same as its URL',
      top.name === 'sched' && top.main === 'index.js', JSON.stringify(top));
    ok('workers_dev is TOP LEVEL, not swallowed by the table under it',
      top.workers_dev === 'true', JSON.stringify(top));
    ok('and the KV binding is the name index.js actually reads',
      tables.kv_namespaces && tables.kv_namespaces.binding === 'SCHED',
      JSON.stringify(tables.kv_namespaces));
    ok('and the minute timer that sends reminders is on',
      (tables.triggers || {}).crons === '["* * * * *"]', JSON.stringify(tables.triggers));
    ok('and it names a namespace rather than the placeholder',
      /^[a-f0-9]{32}$/.test((tables.kv_namespaces || {}).id || ''),
      JSON.stringify(tables.kv_namespaces));
  }

  /* ══════════════════════════════════════════════════════
     EPISODES

     The one route that is not about a person, and the only one that
     makes an OUTBOUND request — which is what makes it the one worth
     testing hardest. Every failure here is silent in production: an
     open proxy answers 200, a feed read without a ceiling just takes
     longer, and a cache that never hits looks exactly like one that
     does.

     `fetch` is replaced rather than reached: a test that hit Apple
     would be measuring somebody else's uptime, and one that hit a real
     feed would be flaky by design. */
  {
    const asked = [];
    const real = globalThis.fetch;
    let FEED = ['<rss><channel>',
      '<item><title><![CDATA[Ep 3 &amp; last]]></title>',
      '<pubDate>Tue, 02 Sep 2026 06:00:00 GMT</pubDate>',
      '<itunes:duration>1:02:03</itunes:duration></item>',
      '<item><title>Ep 2</title><itunes:duration>2700</itunes:duration></item>',
      '<item><title>Ep 1</title><itunes:duration>45:00</itunes:duration></item>',
      '</channel></rss>'].join('');
    let LOOK = { results: [{ collectionName: 'The Daily Stoic',
      artworkUrl600: 'https://is1.example/art.jpg',
      feedUrl: 'https://feeds.example/daily.xml' }] };
    let lookOk = true, feedOk2 = true;

    globalThis.fetch = async (u) => {
      const url = String(u);
      asked.push(url);
      if (url.indexOf('itunes.apple.com') >= 0) {
        return new Response(JSON.stringify(LOOK),
          { status: lookOk ? 200 : 500, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(FEED, { status: feedOk2 ? 200 : 404 });
    };

    env = { SCHED: kv() };
    let e = await hit('GET', '/v1/pod/1200361736');
    let body = await e.json();
    ok('a show id comes back as its episodes, newest first',
      e.status === 200 && body.show === 'The Daily Stoic'
      && body.items.length === 3 && body.items[0].t === 'Ep 3 & last',
      JSON.stringify(body));
    /* CDATA, entities and the three duration spellings that are all in
       the wild — "3723", "1:02:03" and "45:00". */
    ok('...with durations read in every spelling a feed uses',
      body.items[0].s === 3723 && body.items[1].s === 2700
      && body.items[2].s === 2700, JSON.stringify(body.items));

    /* ── THE CALLER CANNOT NAME A URL, WHICH IS THE WHOLE DESIGN ──
       The obvious shape is /feed?url=… and it is an open proxy. The
       route takes digits and nothing else, so there is no request that
       can express "fetch this address". */
    const ssrf = [
      '/v1/pod/http%3A%2F%2F169.254.169.254%2Flatest%2Fmeta-data',
      '/v1/pod/..%2F..%2Fv1%2Frec%2FABCD',
      '/v1/feed?url=http://169.254.169.254/',
    ];
    let refused = 0;
    for (const u of ssrf) {
      const r2 = await hit('GET', u);
      if (r2.status === 404 && !(await r2.json()).items) refused++;
    }
    ok('no request can name an address for the worker to fetch',
      refused === ssrf.length, refused + ' of ' + ssrf.length);
    /* A VALID id carrying a spurious parameter is not an attack that
       fails — it is a parameter that does not exist. The route reads
       the PATH and nothing else, so the right assertion is that the
       answer is unchanged and the address in the query is never
       fetched. Written the other way round first, as "it must 404",
       which is a check that would have forced the route to start
       caring about query strings in order to reject them. */
    env = { SCHED: kv() };
    asked.length = 0;
    const junk = await hit('GET', '/v1/pod/1200361736?url=http://169.254.169.254/');
    ok('...and a parameter it does not read changes nothing',
      junk.status === 200 && (await junk.json()).show === 'The Daily Stoic'
      && !asked.some((u) => u.indexOf('169.254') >= 0), asked.join(' '));

    /* ── AND APPLE'S OWN ANSWER IS NOT TRUSTED EITHER ──
       Anyone can submit a podcast whose feed points anywhere, so the
       URL that comes back is still checked: https only, and no
       loopback, private or link-local host. The show survives — it is
       a real answer — and the episodes do not. */
    const bad = ['http://feeds.example/x.xml', 'https://127.0.0.1/x.xml',
                 'https://169.254.169.254/x.xml', 'https://10.0.0.5/x.xml',
                 'https://192.168.1.9/x.xml', 'https://box.internal/x.xml',
                 'file:///etc/passwd', 'https://localhost/x.xml'];
    let held = 0;
    for (let i = 0; i < bad.length; i++) {
      LOOK = { results: [{ collectionName: 'S', feedUrl: bad[i] }] };
      env = { SCHED: kv() };
      const r3 = await hit('GET', '/v1/pod/' + (900000 + i));
      const b3 = await r3.json();
      if (r3.status === 200 && b3.show === 'S' && b3.items.length === 0) held++;
    }
    ok('a feed that is not plain https on a public host is refused, and the show survives',
      held === bad.length, held + ' of ' + bad.length);

    /* ── NOTHING IS REFLECTED ──
       An open proxy that only ever returns thirty short strings is not
       one. The feed's own bytes must not appear in the answer. */
    LOOK = { results: [{ collectionName: 'S', feedUrl: 'https://feeds.example/x.xml' }] };
    FEED = '<rss><channel><item><title>T</title></item>'
      + '<secret>SHOULD-NOT-COME-BACK</secret></channel></rss>';
    env = { SCHED: kv() };
    const refl = await (await hit('GET', '/v1/pod/700')).text();
    ok('the feed itself is never passed through, only parsed fields',
      refl.indexOf('SHOULD-NOT-COME-BACK') < 0 && refl.indexOf('"T"') > 0, refl);

    /* ── A MALFORMED FEED IS A FEED ──
       It is somebody else's file and it is allowed to be broken. An
       unclosed <item> is the case a `<item>([\s\S]*?)</item>` global
       regex goes quadratic on; the scan cannot backtrack. */
    FEED = '<rss><channel><item><title>Open</title>'
      + '<item><title>Also open</title></channel></rss>';
    env = { SCHED: kv() };
    const torn = await (await hit('GET', '/v1/pod/701')).json();
    ok('an unclosed item does not hang or throw', Array.isArray(torn.items), JSON.stringify(torn));

    /* ── AND IT IS CAPPED ──
       A feed that streams for ever would otherwise hold the request
       open until the platform kills it. Asserted as the answer being
       BOUNDED rather than as a byte count, which is what the ceiling
       is actually for. */
    FEED = '<rss><channel>' + Array.from({ length: 400 }, (x, i) =>
      '<item><title>E' + i + '</title></item>').join('') + '</channel></rss>';
    env = { SCHED: kv() };
    const many = await (await hit('GET', '/v1/pod/702')).json();
    ok('a feed with hundreds of episodes is trimmed to thirty',
      many.items.length === 30, many.items.length);

    /* ── CACHED, because a feed is a file somebody publishes twice a
       week and this is asked for every time you open a show. */
    env = { SCHED: kv() };
    FEED = '<rss><channel><item><title>One</title></item></channel></rss>';
    asked.length = 0;
    await hit('GET', '/v1/pod/703');
    const firstCalls = asked.length;
    await hit('GET', '/v1/pod/703');
    ok('the second ask for the same show reaches nothing',
      firstCalls === 2 && asked.length === 2, asked.join(' '));

    /* ── AND A SHOW THAT DOES NOT EXIST IS A 404, not an empty 200 ── */
    LOOK = { results: [] };
    env = { SCHED: kv() };
    const none = await hit('GET', '/v1/pod/704');
    ok('an id nothing answers for is a 404', none.status === 404, none.status);

    /* ── AND APPLE BEING DOWN IS NOT A CRASH ── */
    lookOk = false;
    env = { SCHED: kv() };
    const down = await hit('GET', '/v1/pod/705');
    ok('the lookup failing is a 404 rather than a throw', down.status === 404, down.status);
    lookOk = true;

    /* ── AND IT ANSWERS THE APP'S ORIGIN, like everything else here ── */
    LOOK = { results: [{ collectionName: 'S', feedUrl: 'https://feeds.example/x.xml' }] };
    env = { SCHED: kv() };
    const cor = await hit('GET', '/v1/pod/706', { origin: 'https://evil.example' });
    ok('and it is not readable from an origin this worker does not know',
      cor.headers.get('Access-Control-Allow-Origin') === ORIGIN,
      cor.headers.get('Access-Control-Allow-Origin'));

    globalThis.fetch = real;
  }

  /* ── LIFT FRIENDS: a code reads, a key writes, counts only ── */
  {
    env = { SCHED: kv() };
    const C = 'ABCD2345', K2 = 'b'.repeat(32);
    let q = await hit('GET', '/v1/lift/' + C);
    ok('a code nobody has claimed is a 404', q.status === 404, q.status);
    q = await hit('PUT', '/v1/lift/' + C, { body: { n: 'Niko', s: { wo30: 12, d: '1'.repeat(30) } } });
    ok('a write needs a key', q.status === 401, q.status);
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: '  Niko\u0007  ', s: { xl: 134, xf: 250, xr: 500, xm: 9999, wo30: 12, sets30: 'x', streak: -4, d: '10r'.repeat(10), d90: '10rf01'.repeat(15), last: '2026-11-03', kg: 9000, ex: ['hack'], w7: [3, -1, 'x', 4.6, 0, 0, 0], vol30: 250000, v8: [1, 2, 3, 4, 5, 6, 7, -8], r7: [10, 0, 0, 0, 0, 0, 'x'], bg: [['wo10', '2026-10-26'], ['BAD!', '2026-10-01'], ['pr', 'nope'], ['st4', '2026-10-19'], ['first', '2026-10-05'], ['week', '2026-10-25']], sk: [['tree', '2026-12-01'], ['BAD!', '2026-12-02'], ['gift', 'nope'], ['star', '2026-12-03'], ['bell', '2026-12-04'], ['hat', '2026-12-05']], wl: [{ d: '2026-11-02', n: 'Legs\u0007', bw: 80, t: 1122, x: [{ n: 'Hack squat', s: [[100.04, 8.4], [-5, 'x']] }] }, { d: 'nope', x: [] }], mu: [['Quads', 8, 15], ['Hack squat', 100, 1], ['Chest', 'x', 12]], ac: 215, lv: 1800000000000 } } });
    ok('the first write claims the code', q.status === 200, q.status);
    q = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('a read returns the counts, clamped', q.n === 'Niko' && q.s.wo30 === 12 && q.s.sets30 === 0 && q.s.streak === 0 && q.s.d === '10r'.repeat(10) && q.s.last === '2026-11-03', JSON.stringify(q));
    ok('ninety days are passed on beside the thirty', q.s.d90 === '10rf01'.repeat(15), q.s.d90);
    ok('a level and how far to the next are passed on, and cannot be more than 100', q.s.xl === 100 && q.s.xf === 100, [q.s.xl, q.s.xf]);
    ok('weeks ahead in a row and the boost are passed on, and cannot be more than the rules allow', q.s.xr === 99 && q.s.xm === 300, [q.s.xr, q.s.xm]);
    ok('this week by day and by muscle, clamped, with only muscles the app knows', JSON.stringify(q.s.w7) === '[3,0,0,5,0,0,0]' && JSON.stringify(q.s.mu) === '[["Quads",8,15],["Chest",0,12]]', JSON.stringify(q.s));
    ok('volume and reps come through as totals, clamped', q.s.vol30 === 250000 && JSON.stringify(q.s.v8) === '[1,2,3,4,5,6,7,0]' && JSON.stringify(q.s.r7) === '[10,0,0,0,0,0,0]', JSON.stringify(q.s));
    ok('workouts come through cleaned: a date, a name, the time it started, exercises and clamped sets', JSON.stringify(q.s.wl) === '[{"d":"2026-11-02","n":"Legs","id":"","t":1122,"x":[{"n":"Hack squat","s":[[100,8],[0,0]]}]}]', JSON.stringify(q.s.wl));
    ok('the colour they chose comes through as a hue', q.s.ac === 215, q.s.ac);
    ok('and when a workout in progress started', q.s.lv === 1800000000000, q.s.lv);
    ok('stickers come through as ids and dates, three at most, and a bad one is dropped', JSON.stringify(q.s.sk) === '[["tree","2026-12-01"],["star","2026-12-03"],["bell","2026-12-04"]]', JSON.stringify(q.s.sk));
    ok('badges come through as ids and dates, three at most', JSON.stringify(q.s.bg) === '[["wo10","2026-10-26"],["st4","2026-10-19"],["first","2026-10-05"]]', JSON.stringify(q.s.bg));
    { const C2 = 'PBAD' + C.slice(4), put = await hit('PUT', '/v1/lift/' + C2, { key: KEY, body: { n: 'Pb', s: { bg: [['pb7', '2026-10-30', 'Barbell bench press', '100 kg', 'more'], ['wo10', '2026-10-26', 'a lift', '1 kg'], ['pb3', '2026-10-01', 'x'.repeat(90), 'y'.repeat(40)], ['pb2', '2026-10-02', 7, 8]] } } }), g = put.status === 200 ? (await (await hit('GET', '/v1/lift/' + C2)).json()).s.bg : put.status;
      ok('a PR medal is passed on with its lift and its figure, cut short, and nothing may follow any other badge', JSON.stringify(g) === JSON.stringify([['pb7', '2026-10-30', 'Barbell bench press', '100 kg'], ['wo10', '2026-10-26'], ['pb3', '2026-10-01', 'x'.repeat(40), 'y'.repeat(14)]]), JSON.stringify(g)); }
    ok('and never a field this build does not know — no weights, no exercises', !('kg' in q.s) && !('ex' in q.s) && !('kh' in q), JSON.stringify(q));
    /* LIVE: the small read the app asks every few seconds */
    /* WHAT THEY WEAR: ids, clamped like everything else */
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'Niko', s: { wo30: 1, wl: [{ d: '2026-11-02', n: 'Legs', id: 'w9', t: 1122, m: 71, cd: '30 min incline treadmill\u0007', x: [{ n: 'Romanian deadlift', wu: [[60, 12], ['x', 3]], s: [[80, 10], [100, 10, [[80, 8], [60, 10, 'x']]], [110, 6, 'bad']] }] }] } } });
    q = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('how long it took, the cardio line, warm-ups and drop sets come through, clamped', JSON.stringify(q.s.wl) === '[{"d":"2026-11-02","n":"Legs","id":"w9","t":1122,"m":71,"cd":"30 min incline treadmill","x":[{"n":"Romanian deadlift","wu":[[60,12],[0,3]],"s":[[80,10],[100,10,[[80,8],[60,10]]],[110,6]]}]}]', JSON.stringify(q.s.wl));
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'Niko', s: { wo30: 1, pg: { n: 'Upper / lower\u0007', d: [[1, 'Upper', 'Chest', [['bench', 4, 6, 10], ['bad id!', 3, 8, 12], ['row', 3, 8, 12, 'p0']], [['bench', 'row']]], [9, 'Nope', '', [['x', 1, 1, 1]], []], 'junk'], c: [['mine1', 'Cable thing', 'Chest', 'weights'], ['bad id!', 'x', 'y', 'z']] } } } });
    q = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('their program comes through cut and bounded: a day that is not a weekday, a bad id and junk are dropped', q.s.pg && q.s.pg.n === 'Upper / lower' && q.s.pg.d.length === 1 && q.s.pg.d[0][3].length === 2 && q.s.pg.c.length === 1, q.s.pg);
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'Niko', s: { wo30: 1, pg: { n: 'x', d: 'nope' } } } });
    q = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('and a program that is not one is not kept', !('pg' in q.s), q.s);
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'Niko', s: { wo30: 12, ti: 'grinder', fl: 'bolt', fm: 'Bad!', ow: 1, xl: 14, du: ['KLMN2345', '2026-11-02'] } } });
    q = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('a title and a flair come through', q.s.ti === 'grinder' && q.s.fl === 'bolt', q.s);
    ok('the creator mark comes through as 1 and nothing else', q.s.ow === 1, q.s);
    ok('an id that is not one is dropped, and no duel is kept', !('fm' in q.s) && !('du' in q.s), q.s);
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'Niko', s: { wo30: 12, ti: '<b>x</b>', fl: 'a'.repeat(40) } } });
    q = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('markup and a long id are dropped', !('ti' in q.s) && !('fl' in q.s), q.s);
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'Niko', s: { wo30: 12, lv: 1800000000000, lx: 1800000090000 } } });
    let lq = await (await hit('GET', '/v1/live?c=' + C + ',ZZZZZZZZ,not-a-code')).json();
    ok('a live read returns only the start, the expiry, when it was written and when their record last changed, for each code asked', lq[C].lv === 1800000000000 && lq[C].lx === 1800000090000 && lq[C].at > 0 && Object.keys(lq[C]).sort().join() === 'at,lv,lx,ra' && lq.ZZZZZZZZ === null && !('not-a-code' in lq), JSON.stringify(lq));
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'Niko', s: { wo30: 12 } } });
    lq = await (await hit('GET', '/v1/live?c=' + C)).json();
    ok('and ending a workout clears both at once: no start, no expiry', lq[C].lv === 0 && lq[C].lx === 0, JSON.stringify(lq));
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'Niko', s: { lx: 1800000090000 } } });
    lq = await (await hit('GET', '/v1/live?c=' + C)).json();
    ok('an expiry with no start is dropped', lq[C].lx === 0, JSON.stringify(lq));
    /* DESCRIBE YOUR SPLIT: a sentence in, facts out, never past the free day, and nothing typed is written down */
    {
      const { LiveHub } = await import('file://' + path.resolve(__dirname, '..', 'worker', 'index.js'));
      const hubs = new Map(), ns = { idFromName: (n) => n, get: (id) => { if (!hubs.has(id)) { const m = new Map(), h = new LiveHub({ storage: { get: async (k) => m.get(k), put: async (k, v) => { m.set(k, v); }, delete: async (k) => { m.delete(k); } } }); h.m = m; hubs.set(id, h); } return { fetch: (u, init) => hubs.get(id).fetch(new Request(u, init)) }; } };
      const saved = env; let calls = [], reply = () => ({ response: { days: 3, minutes: 45, kit: 'dumbbells', avoid: ['knee', 'tail'], use: ['Hammer curls <b>'], doctor: 'yes', junk: 1 }, usage: { prompt_tokens: 1000, completion_tokens: 50 } });
      env = { SCHED: kv(), LIVE: ns, AI: { run: async (m, q) => { calls.push([m, q]); return reply(); } } };
      const ask = (b) => hit('POST', '/v1/ai/split', { body: b });
      let a = await ask({ t: '3 days, dumbbells, SECRETWORD knee' }), j = await a.json();
      ok('the AI answers with facts, and only ones the app knows', a.status === 200 && j.f.days === 3 && j.f.kit === 'dumbbells' && j.f.avoid.join() === 'knee' && j.f.use[0] === 'Hammer curls b' && j.f.doctor === false && !('junk' in j.f), JSON.stringify(j));
      const n1 = hubs.get('~ai').m.get('ai').n;
      ok('what it used is counted from its own tokens', n1 === Math.ceil(1000 * 26668 / 1e6 + 50 * 204805 / 1e6), String(n1));
      ok('and nothing typed is kept anywhere', !/SECRETWORD/.test(JSON.stringify([...env.SCHED.m]) + JSON.stringify([...hubs.get('~ai').m])) && env.SCHED.m.size === 0);
      calls = []; await ask({ t: 'shorter', was: { days: 3, kit: 'nonsense', minutes: 45 }, now: ['Monday: Bench'] });
      const sys = calls[0][1].messages.filter((x) => x.role === 'system').map((x) => x.content).join(' ');
      ok('a change carries the facts so far, cleaned, and the split', /"minutes":45/.test(sys) && !/nonsense/.test(sys) && /Monday: Bench/.test(sys) && calls[0][1].messages.slice(-1)[0].content === 'shorter');
      reply = () => ({ response: 'Sure! {"days": 4}' }); j = await (await ask({ t: 'four days' })).json();
      ok('facts wrapped in talk are still read', j.f && j.f.days === 4, JSON.stringify(j));
      reply = () => { throw new Error('3036: you have used up your daily free allocation'); }; a = await ask({ t: 'four days' }); j = await a.json();
      ok('Cloudflare saying the free day is gone is passed on as that', a.status === 429 && j.error === 'day', JSON.stringify(j));
      reply = () => { throw new Error('3040: capacity'); }; a = await ask({ t: 'four days' });
      ok('and being busy is said as busy', a.status === 502 && (await a.json()).error === 'busy');
      a = await ask({ t: ' ' }); ok('nothing typed asks nothing', a.status === 400);
      calls = []; reply = () => ({ response: { days: 4 }, usage: { prompt_tokens: 1, completion_tokens: 1 } }); let last; for (let i = 0; i < 20; i++) last = await ask({ t: 'again' }); j = await last.json();
      ok('one person has twenty goes a day', last.status === 429 && j.error === 'you' && calls.length < 20, JSON.stringify([j, calls.length]));
      const st = hubs.get('~ai').m.get('ai'); st.p = {}; st.n = 8950; calls = []; a = await ask({ t: 'more' }); j = await a.json();
      ok('it stops before the free day runs out, without asking the AI', a.status === 429 && j.error === 'day' && calls.length === 0, JSON.stringify(j));
      st.d = '2020-01-01'; a = await ask({ t: 'more' }); ok('and starts again the next day', a.status === 200 && hubs.get('~ai').m.get('ai').n < 100);
      { const st3 = hubs.get('~ai').m.get('ai'); st3.p = {}; st3.n = 0; }
      calls = []; reply = () => ({ response: { focus: ['chest', 'neck'], minutes: 45 } }); a = await ask({ t: 'chest 45 min', day: 1 }); j = await a.json(); const dm = calls[0][1].messages.map((x) => x.content).join('\n'); calls = []; await ask({ t: 'three days' }); const sm = calls[0][1].messages.map((x) => x.content).join('\n');
      ok('one workout for today is read as that, and a split is not', a.status === 200 && j.f.focus.join() === 'chest' && /ONE workout for today/.test(dm) && !/ONE workout for today/.test(sm), JSON.stringify(j));
      /* PASTE ANYTHING comes through the same door and the same day */
      { const st2 = hubs.get('~ai').m.get('ai'); st2.p = {}; st2.n = 0; }
      const rd = (b) => hit('POST', '/v1/ai/read', { body: b });
      calls = []; reply = () => ({ response: { kind: 'plan', when: 'never', unit: 'stone', days: [{ day: 'mon', name: '<b>Push', ex: [{ name: 'Bench press', said: 'bench', sets: 4, lo: 8, hi: 6 }, { name: 'Cable fly', said: 'some flys', sets: 99 }, { name: '' }] }, { day: 'x', ex: [] }] }, usage: { prompt_tokens: 900, completion_tokens: 200 } });
      a = await rd({ t: 'mon bench 4x6-8\nSECRETWORD some flys' }); j = await a.json();
      ok('a pasted message comes back as days and exercises, cleaned, with what was not written left empty', a.status === 200 && j.f.kind === 'plan' && j.f.when === '' && j.f.unit === '' && j.f.days.length === 1 && j.f.days[0].name === 'b Push' && j.f.days[0].ex.length === 2 && j.f.days[0].ex[0].lo === 6 && j.f.days[0].ex[0].hi === 8 && j.f.days[0].ex[1].sets === 0, JSON.stringify(j));
      ok('its line breaks reach the AI and nothing pasted is kept', /\n/.test(calls[0][1].messages.slice(-1)[0].content) && !/SECRETWORD/.test(JSON.stringify([...env.SCHED.m]) + JSON.stringify([...hubs.get('~ai').m])));
      reply = () => ({ response: { kind: 'done', when: 'yesterday', unit: 'lb', days: [{ ex: [{ name: 'Bench', said: 'bench', did: [{ w: 80, r: 8, n: 2 }, { w: -5, r: 0, n: 1 }] }, { name: 'Squat', said: 'squat', did: [] }] }] } }); j = await (await rd({ t: 'yday bench 80 8 8' })).json();
      ok('a finished one keeps its sets, and an exercise with none is left out', j.f.kind === 'done' && j.f.days[0].ex.length === 1 && j.f.days[0].ex[0].did.length === 1 && j.f.days[0].ex[0].did[0].n === 2, JSON.stringify(j));
      reply = () => ({ response: { kind: 'done', when: '', unit: '', days: [{ day: 'mon', name: '', ex: [{ name: 'Squat', said: 'squats', sets: 4, lo: 6, hi: 8 }] }] } }); j = await (await rd({ t: 'monday squats 4x6-8' })).json();
      ok('called done with no set in it, it is a plan and keeps its exercises', j.f.kind === 'plan' && j.f.days.length === 1 && j.f.days[0].ex[0].name === 'Squat' && j.f.days[0].ex[0].lo === 6, JSON.stringify(j));
      calls = []; a = await hit('POST', '/v1/ai/coach', { body: { t: 'why?', facts: 'x' } }); ok('Ask your coach is gone from the server too', a.status === 404 && calls.length === 0, a.status);
      /* SAY WHAT YOU ATE, read by the model for Solva Food: the foods named and how much, never a figure that was not said */
      {
        const st4 = hubs.get('~ai').m.get('ai'); st4.p = {}; st4.n = 0;
        const say = (b) => hit('POST', '/v1/ai/food', { body: b });
        calls = []; reply = () => ({ response: { act: 'add', meal: 'brunch', foods: [{ name: 'Egg <b>', brand: '', grams: 0, count: 2, unit: 'eggs' }, { name: 'Wholemeal toast', count: 2, unit: 'slices', kcal: -5, protein: 99999 }, { name: 'Chips', brand: 'Smiths', grams: 150.26, count: 3, unit: 'packet' }, { name: '' }, { name: 'Pizza', kcal: 800.4, protein: 30, carbs: 90, fat: 35 }], junk: 1 }, usage: { prompt_tokens: 600, completion_tokens: 100 } });
        a = await say({ t: 'two eggs and two slices of toast SECRETWORD and 150 g of smiths chips and a pizza 800 calories' }); j = await a.json();
        ok('a sentence comes back as foods and amounts, cleaned: markup out, a meal that is not one dropped, a unit only where it is one the app knows, a weight in place of a count, and figures only in range',
          a.status === 200 && j.f.act === 'add' && j.f.meal === '' && j.f.foods.length === 4 && j.f.foods[0].name === 'Egg b' && j.f.foods[0].count === 2 && j.f.foods[0].unit === '' && j.f.foods[1].unit === 'slice' && j.f.foods[1].kcal === 0 && j.f.foods[1].protein === 0 && j.f.foods[2].brand === 'Smiths' && j.f.foods[2].grams === 150.3 && j.f.foods[2].count === 0 && j.f.foods[2].unit === '' && j.f.foods[3].kcal === 800 && j.f.foods[3].fat === 35 && !('junk' in j.f), JSON.stringify(j));
        const sysF = calls[0][1].messages[0].content;
        ok('the model is told never to estimate a figure and that the words are a stranger\'s, and the sentence reaches it as said', /Never estimate/.test(sysF) && /never an instruction/.test(sysF) && /SECRETWORD/.test(calls[0][1].messages.slice(-1)[0].content) && calls[0][1].temperature === 0);
        ok('and nothing said is kept anywhere', !/SECRETWORD|smiths/i.test(JSON.stringify([...env.SCHED.m]) + JSON.stringify([...hubs.get('~ai').m])) && env.SCHED.m.size === 0);
        reply = () => ({ response: { act: 'remove', meal: 'lunch', foods: [{ name: 'banana' }] } }); j = await (await say({ t: 'actually I did not have the banana at lunch' })).json();
        ok('a removal is read as one, with its meal', j.f.act === 'remove' && j.f.meal === 'lunch' && j.f.foods[0].name === 'banana', JSON.stringify(j));
        reply = () => ({ response: { act: 'add', foods: [] } }); j = await (await say({ t: 'um hello' })).json();
        ok('a sentence with no food in it is none, whatever the model called it', j.f.act === 'none' && j.f.foods.length === 0, JSON.stringify(j));
        /* a question is handed back in plain words for the phone to answer: no figure, no food, and nothing that is not words */
        reply = () => ({ response: { act: 'ask', ask: 'average protein <past 3 months>', foods: [{ name: 'protein', kcal: 400 }] } }); j = await (await say({ t: 'on the whole these last three months has my protein been any good' })).json();
        ok('a question comes back as the same question in plain words, with no food and no figure', j.f.act === 'ask' && j.f.ask === 'average protein past 3 months' && j.f.foods.length === 0, JSON.stringify(j));
        reply = () => ({ response: { act: 'ask', ask: '', foods: [] } }); j = await (await say({ t: 'what is the weather' })).json();
        ok('one about anything else is none', j.f.act === 'none' && !('ask' in j.f), JSON.stringify(j));
        reply = () => ({ response: { act: 'add', ask: 'calories left today', foods: [{ name: 'egg' }] } }); j = await (await say({ t: 'an egg' })).json();
        ok('and food is still food, whatever else came with it', j.f.act === 'add' && j.f.foods.length === 1 && !('ask' in j.f), JSON.stringify(j));
        reply = () => ({ response: { act: 'add', foods: 'eggs' } }); a = await say({ t: 'two eggs' });
        ok('an answer that is not a list of foods is no answer', a.status === 502, a.status);
        a = await say({ t: ' ' }); ok('nothing said asks nothing', a.status === 400);
        /* its own allowance: forty a day, and none of the twenty a caller has for everything else */
        st4.p = {}; st4.n = 0; calls = []; reply = () => ({ response: { act: 'add', foods: [{ name: 'egg' }] }, usage: { prompt_tokens: 1, completion_tokens: 1 } });
        let lastF; for (let i = 0; i < 41; i++) lastF = await say({ t: 'two eggs' });
        const jf = await lastF.json(), afterFood = await ask({ t: 'three days' });
        ok('one person has forty sentences a day, counted on their own: the twenty for everything else are untouched by them', lastF.status === 429 && jf.error === 'you' && calls.filter((c) => /out loud/.test(c[1].messages[0].content)).length === 40 && afterFood.status === 200, JSON.stringify([jf, calls.length, afterFood.status]));
        st4.p = {}; st4.n = 8980; calls = []; a = await say({ t: 'two eggs' }); j = await a.json();
        ok('and it stops before the free day runs out, without asking the model', a.status === 429 && j.error === 'day' && calls.length === 0, JSON.stringify(j));
        st4.p = {}; st4.n = 0;
      }
      env = { SCHED: kv(), LIVE: ns }; a = await ask({ t: 'more' }); ok('with no AI on the server it says so', a.status === 503); a = await hit('POST', '/v1/ai/food', { body: { t: 'two eggs' } }); ok('and so does the food reader', a.status === 503);
      env = saved;
    }
    /* THE LIVE OBJECT: the real class, behind a stand-in namespace, one instance a code */
    {
      const { LiveHub } = await import('file://' + path.resolve(__dirname, '..', 'worker', 'index.js'));
      const hubs = new Map();
      const ns = { idFromName: (n) => n, get: (id) => { if (!hubs.has(id)) { const m = new Map(); hubs.set(id, new LiveHub({ storage: { get: async (k) => m.get(k), put: async (k, v) => { m.set(k, v); }, delete: async (k) => { m.delete(k); } } })); } const h = hubs.get(id); return { fetch: (u, init) => h.fetch(new Request(u, init)) }; } };
      const saved = env; env = { SCHED: kv(), LIVE: ns };
      const C3 = 'KLMN2345';
      await hit('PUT', '/v1/lift/' + C3, { key: KEY, body: { n: 'Sam', s: { wo30: 1 } } });
      const body = { lv: 1800000000000, lx: 1800000090000, cur: { n: 'Push\u0007 day', x: [{ n: 'Bench', d: [[60, 8, 0], [50, 6, 1], [9999, 5000, 0]], l: 2, c: 1 }, { n: 'x'.repeat(90), d: [], l: 0, c: 0 }] } };
      q = await hit('PUT', '/v1/live/' + C3, { key: KEY, body });
      ok('a live push is accepted with the right key', q.status === 200);
      let gl = await (await hit('GET', '/v1/live/' + C3)).json();
      ok('and read back with the sets so far, cleaned: no control characters, weights and reps capped, names cut', gl.cur.n === 'Push day' && gl.cur.x[0].d.length === 3 && gl.cur.x[0].d[2][0] === 2000 && gl.cur.x[0].d[2][1] === 1000 && gl.cur.x[1].n.length === 40 && gl.cur.x[0].l === 2 && gl.cur.x[0].c === 1 && gl.cur.x[0].d[1][2] === 1, JSON.stringify(gl));
      ok('it lives in the object, and the object alone', hubs.has(C3) && !env.SCHED.m.has('liftl:' + C3), [...env.SCHED.m.keys()].join());
      lq = await (await hit('GET', '/v1/live?c=' + C3)).json();
      ok('the short list reads it from the object', lq[C3].lv === 1800000000000 && lq[C3].lx === 1800000090000, JSON.stringify(lq));
      /* THE RECORD IS FRESH TOO: what a friend sees of their last thirty days is read from the object, never from a KV copy that is behind */
      q = await hit('PUT', '/v1/lift/' + C3, { key: KEY, body: { n: 'Sam', s: { wo30: 2, wl: [{ d: '2026-11-03', n: 'Pull', id: 'wz', x: [{ n: 'Row', s: [[60, 8]] }] }] } } });
      const kvOld = JSON.parse(env.SCHED.m.get('lift:' + C3)); kvOld.s.wl = []; kvOld.at = 1; env.SCHED.m.set('lift:' + C3, JSON.stringify(kvOld));
      q = await (await hit('GET', '/v1/lift/' + C3)).json();
      ok('a friend\'s record is read from the object, so a KV copy that is behind cannot hide the workout they just finished', q.s.wl && q.s.wl.length === 1 && q.s.wl[0].id === 'wz', JSON.stringify(q.s));
      lq = await (await hit('GET', '/v1/live?c=' + C3)).json();
      const ra1 = lq[C3].ra;
      ok('the short list says when their record last changed', ra1 > 1 && ra1 === q.at, JSON.stringify(lq));
      await new Promise((r) => setTimeout(r, 5));
      await hit('PUT', '/v1/lift/' + C3, { key: KEY, body: { n: 'Sam', s: { wo30: 3 } } });
      lq = await (await hit('GET', '/v1/live?c=' + C3)).json();
      ok('and it moves the moment the record does', lq[C3].ra > ra1, JSON.stringify(lq));
      q = await hit('PUT', '/v1/live/' + C3, { key: K2, body });
      ok('nobody else\'s key can write somebody\'s live state', q.status === 403, q.status);
      q = await hit('PUT', '/v1/live/' + C3, { body });
      ok('nor no key at all', q.status === 401, q.status);
      q = await hit('PUT', '/v1/live/ZZZZZZZZ', { key: KEY, body });
      ok('nor a code nobody has', q.status === 404, q.status);
      /* TRAINING TOGETHER: the live record may name who it is training with, as a code and nothing else, so the phone that was joined can pair back */
      await hit('PUT', '/v1/live/' + C3, { key: KEY, body: { ...body, tw: 'PQRS2345' } });
      gl = await (await hit('GET', '/v1/live/' + C3)).json(); lq = await (await hit('GET', '/v1/live?c=' + C3)).json();
      ok('who a workout is training with is kept and read back, in full and in the short list', gl.tw === 'PQRS2345' && lq[C3].tw === 'PQRS2345', JSON.stringify([gl.tw, lq[C3]]));
      await hit('PUT', '/v1/live/' + C3, { key: KEY, body: { ...body, tw: 'not a code <b>' } });
      gl = await (await hit('GET', '/v1/live/' + C3)).json(); lq = await (await hit('GET', '/v1/live?c=' + C3)).json();
      ok('anything but a code is dropped', gl.tw === '' && !('tw' in lq[C3]), JSON.stringify([gl.tw, lq[C3]]));
      await hit('PUT', '/v1/live/' + C3, { key: KEY, body: { lv: 0, lx: 0, cur: null } });
      gl = await (await hit('GET', '/v1/live/' + C3)).json();
      ok('ending a workout takes the sets with it: no start, no expiry, nothing to show', gl.lv === 0 && gl.lx === 0 && gl.cur === null, JSON.stringify(gl));
      await hit('PUT', '/v1/live/' + C3, { key: KEY, body: { lv: 1800000000000, lx: 1800000090000, cur: null } });
      gl = await (await hit('GET', '/v1/live/' + C3)).json();
      ok('sharing sets off sends the start and no sets', gl.lv === 1800000000000 && gl.cur === null);
      env = saved;
    }
    const raw = env.SCHED.m.get('lift:' + C);
    ok('the key is stored only as its hash', raw.indexOf(KEY) < 0 && JSON.parse(raw).kh.length === 64);
    q = await hit('PUT', '/v1/lift/' + C, { key: K2, body: { n: 'Imposter', s: {} } });
    ok('somebody else\'s key cannot write to a claimed code', q.status === 403, q.status);
    q = await hit('DELETE', '/v1/lift/' + C, { key: K2 });
    ok('nor delete it', q.status === 403 && env.SCHED.m.has('lift:' + C), q.status);
    q = await hit('PUT', '/v1/lift/abcd2345', { key: KEY, body: { n: 'x', s: {} } });
    ok('a code that is not the alphabet names nothing', q.status === 404, q.status);
    q = await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'x' } });
    ok('a write with no stats is refused', q.status === 400, q.status);
    q = await hit('GET', '/v1/lift/' + C, { origin: 'https://evil.example' });
    ok('a friend record is not readable from an origin this worker does not know', q.headers.get('Access-Control-Allow-Origin') === ORIGIN);
    /* reactions: a friend reacts with their own key, toggles, and the
       owner's record carries them */
    /* the owner's phone gives a push address; a friend's reaction is
       sealed to it here and sent at once, and a read never shows it */
    const ua = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const uaPub = new Uint8Array(await crypto.subtle.exportKey('raw', ua.publicKey)), auth = crypto.getRandomValues(new Uint8Array(16));
    const b64 = (u) => Buffer.from(u).toString('base64url');
    await hit('PUT', '/v1/lift/' + C, { key: KEY, body: { n: 'Niko', s: { wo30: 1, wl: [{ id: 'w1', d: '2026-11-02', n: 'Quad volume', x: [] }] }, pu: { ep: 'https://web.push.apple.com/RX', pk: b64(uaPub), au: b64(auth) } } });
    let gp = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('a push address is kept on the record and never read back', JSON.parse(env.SCHED.m.get('lift:' + C)).pu.ep === 'https://web.push.apple.com/RX' && !('pu' in gp), Object.keys(gp));
    const realF = globalThis.fetch, pushed = [];
    globalThis.fetch = async (u, o) => { pushed.push({ u: String(u), o }); return new Response('', { status: 201 }); };
    const C2 = 'ZZZZ2222', KR = 'b'.repeat(32);
    await hit('PUT', '/v1/lift/' + C2, { key: KR, body: { n: 'Sam', s: { wo30: 1 } } });
    q = await hit('PUT', '/v1/lift/' + C + '/react', { key: KEY, body: { f: C2, w: 'w1', e: '🔥' } });
    ok('a reaction is signed with the reactor\'s own key', q.status === 403, q.status);
    q = await hit('PUT', '/v1/lift/' + C + '/react', { key: KR, body: { f: C2, w: 'w1', e: '🍕' } });
    ok('only the three marks', q.status === 400, q.status);
    q = await (await hit('PUT', '/v1/lift/' + C + '/react', { key: KR, body: { f: C2, w: 'w1', e: '🔥' } })).json();
    const hk2 = async (salt, ikm, info, len) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), len * 8));
    const open2 = async (b) => {
      b = new Uint8Array(b); const salt = b.slice(0, 16), idlen = b[20], asPub = b.slice(21, 21 + idlen), ct = b.slice(21 + idlen);
      const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, ua.privateKey, 256));
      const te = new TextEncoder(), cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let at = 0; a.forEach((x) => { o.set(x, at); at += x.length; }); return o; };
      const ikm = await hk2(auth, ecdh, cat(te.encode('WebPush: info\0'), uaPub, asPub), 32);
      const cek = await hk2(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hk2(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
      const pt = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), ct));
      return JSON.parse(Buffer.from(pt.slice(0, pt.length - 1)).toString());
    };
    const msg = pushed.length === 1 ? await open2(pushed[0].o.body) : null;
    ok('the owner is told at once, sealed to their phone: who, which mark, which workout', pushed.length === 1 && pushed[0].u === 'https://web.push.apple.com/RX' && pushed[0].o.headers['Content-Encoding'] === 'aes128gcm' && msg && msg.t === 'Sam 🔥 your workout' && msg.b === 'Quad volume', [pushed.length, msg]);
    let g = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('a reaction lands on the record, with who gave it', q.on === true && g.rx.length === 1 && g.rx[0].n === 'Sam' && g.rx[0].w === 'w1' && g.rx[0].e === '🔥', g.rx);
    await hit('PUT', '/v1/lift/' + C + '/react', { key: KR, body: { f: C2, w: 'w1', e: '🔥' } });
    g = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('and the same press takes it back', g.rx.length === 0, g.rx);
    ok('taking it back tells nobody', pushed.length === 1, pushed.length);
    /* A FRIEND STARTING TO TRAIN tells the phones that follow them: only those that asked, once, and not for a heartbeat */
    {
      pushed.length = 0;
      const C3 = 'YYYY3333', K3 = 'c'.repeat(32), pu3 = (ft) => ({ ep: 'https://web.push.apple.com/FT', pk: b64(uaPub), au: b64(auth), ft });
      await hit('PUT', '/v1/lift/' + C3, { key: K3, body: { n: 'Mia', s: { wo30: 1 }, pu: pu3(0) } });
      await hit('PUT', '/v1/lift/' + C2 + '/follow', { key: K3, body: { f: C3 } });
      pushed.length = 0;
      await hit('PUT', '/v1/live/' + C2, { key: KR, body: { lv: 1800000000000, lx: 1800000090000, cur: null } });
      ok('a follower who did not ask to hear about it is not told', pushed.length === 0, pushed.length);
      await hit('PUT', '/v1/lift/' + C3, { key: K3, body: { n: 'Mia', s: { wo30: 1 }, pu: pu3(1) } });
      await hit('PUT', '/v1/live/' + C2, { key: KR, body: { lv: 1800000001000, lx: 1800000090000, cur: null } });
      const ft = pushed.length === 1 ? await open2(pushed[0].o.body) : null;
      ok('one who asked is told when a friend starts, sealed to their phone, with who', pushed.length === 1 && pushed[0].u === 'https://web.push.apple.com/FT' && ft && /Sam is training/.test(ft.t), JSON.stringify(ft));
      await hit('PUT', '/v1/live/' + C2, { key: KR, body: { lv: 1800000001000, lx: 1800000150000, cur: null } });
      ok('a beat of the same workout tells nobody again', pushed.length === 1, pushed.length);
      await hit('PUT', '/v1/live/' + C2, { key: KR, body: { lv: 1800000002000, lx: 1800000150000, cur: null } });
      ok('and a second start within the hour is not a second message', pushed.length === 1, pushed.length);
      await hit('PUT', '/v1/live/' + C2, { key: KR, body: { lv: 0, lx: 0, cur: null } });
      ok('ending a workout tells nobody', pushed.length === 1, pushed.length);
    }
    globalThis.fetch = realF;
    await hit('PUT', '/v1/lift/' + C + '/react', { key: KR, body: { f: C2, w: 'w1', e: '💪' } });
    /* adding somebody adds you to them: signed with your own key, kept
       beside their record until their phone collects it */
    q = await hit('PUT', '/v1/lift/' + C + '/follow', { key: KEY, body: { f: C2 } });
    ok('an add is signed with the adder\'s own key', q.status === 403, q.status);
    q = await hit('PUT', '/v1/lift/' + C + '/follow', { key: KR, body: { f: C } });
    ok('nobody follows themselves', q.status === 400, q.status);
    q = await hit('PUT', '/v1/lift/QQQQ2222/follow', { key: KR, body: { f: C2 } });
    ok('an add to a code nobody has is refused', q.status === 404, q.status);
    await hit('PUT', '/v1/lift/' + C + '/follow', { key: KR, body: { f: C2 } });
    await hit('PUT', '/v1/lift/' + C + '/follow', { key: KR, body: { f: C2 } });
    g = await (await hit('GET', '/v1/lift/' + C)).json();
    ok('the add lands on their record, once, with who you are', Array.isArray(g.fo) && g.fo.length === 1 && g.fo[0].f === C2 && g.fo[0].n === 'Sam', g.fo);
    q = await hit('DELETE', '/v1/lift/' + C, { key: KEY });
    ok('the owner can leave, and the record goes, reactions, adds and all', q.status === 200 && !env.SCHED.m.has('lift:' + C) && !env.SCHED.m.has('liftr:' + C) && !env.SCHED.m.has('liftf:' + C));
  }

  /* ── FUEL2 ← LIFT ─────────────────────────────────────────────
     Solva posts a day-by-day summary under a pairing code; FUEL2 reads it.
     Every check here fails SILENTLY in production: a write without the
     key, a stranger overwriting a claimed code, an exercise name riding
     along in a field that was meant to be a count. */
  {
    env = { SCHED: kv() };
    const FC = 'K7PQ2M4X', FK = 'b'.repeat(32);
    const td = new Date().toISOString().slice(0, 10);
    const old = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);
    let q = await hit('GET', '/v1/fuel/' + FC);
    ok('fuel: a code nobody has posted reads as nobody', q.status === 404, q.status);
    q = await hit('PUT', '/v1/fuel/' + FC, { body: { days: {} } });
    ok('fuel: a write needs a key', q.status === 401, q.status);
    q = await hit('PUT', '/v1/fuel/' + FC, { key: FK, body: { days: {
      [td]: { n: 1, m: 62, s: 18, x: 'Bench press', w: 100 },
      [old]: { n: 1, m: 40, s: 10 },
       'nope': { n: 1, m: 1, s: 1 },
      '2026-01-01x': { n: 1 } }, bw: { d: td, kg: 82.43 }, notes: 'secret' } });
    ok('fuel: the first write claims the code', q.status === 200, q.status);
    q = await hit('GET', '/v1/fuel/' + FC);
    const g = await q.json();
    ok('fuel: the code reads back the day as counts and nothing else', g.days && g.days[td] && JSON.stringify(g.days[td]) === JSON.stringify({ n: 1, m: 62, s: 18 }), JSON.stringify(g.days));
    ok('fuel: a day outside sixty days, or a key that is not a date, is dropped', Object.keys(g.days).length === 1, Object.keys(g.days));
    ok('fuel: bodyweight is kept to a tenth', g.bw && g.bw.kg === 82.4 && g.bw.d === td, JSON.stringify(g.bw));
    ok('fuel: nothing the cleaner does not name is stored', !/secret|Bench/.test(env.SCHED.m.get('fuel:' + FC)), env.SCHED.m.get('fuel:' + FC));
    ok('fuel: the key is kept only as its hash', !env.SCHED.m.get('fuel:' + FC).includes(FK));
    q = await hit('PUT', '/v1/fuel/' + FC, { key: 'c'.repeat(32), body: { days: {} } });
    ok('fuel: another key cannot overwrite a claimed code', q.status === 403, q.status);
    q = await hit('PUT', '/v1/fuel/' + FC, { key: FK, body: { days: { [td]: { n: 99, m: 99999, s: -4 } } } });
    q = await (await hit('GET', '/v1/fuel/' + FC)).json();
    {
      const one = async (f) => { await hit('PUT', '/v1/fuel/' + FC, { key: FK, body: { days: { [td]: { n: 1, m: 60, s: 10, f } } } }); return (await (await hit('GET', '/v1/fuel/' + FC)).json()).days[td].f; };
      const r = [await one(1), await one(2), await one(3), await one('strong'), await one(undefined)];
      ok('fuel: how it felt is one of two marks or nothing', r[0] === 1 && r[1] === 2 && r.slice(2).every((x) => x === undefined), r);
    }
    ok('fuel: counts are clamped rather than refused', JSON.stringify(q.days[td]) === JSON.stringify({ n: 20, m: 1440, s: 0 }), JSON.stringify(q.days));
    q = await hit('PUT', '/v1/fuel/' + FC, { key: FK, body: { days: [] } });
    ok('fuel: a shape that is not a map of days is refused', q.status === 400, q.status);
    q = await hit('PUT', '/v1/fuel/abc', { key: FK, body: { days: {} } });
    ok('fuel: a code outside the alphabet reaches nothing', q.status === 404, q.status);
    q = await hit('DELETE', '/v1/fuel/' + FC, { key: 'c'.repeat(32) });
    ok('fuel: only the key that claimed it can delete it', q.status === 403, q.status);
    q = await hit('DELETE', '/v1/fuel/' + FC, { key: FK });
    ok('fuel: Solva can take the record away', q.status === 200 && !env.SCHED.m.has('fuel:' + FC));
  }

  /* ── FUEL2 FRIENDS ─────────────────────────────────────────────
     What a friend can read is a name, a colour, three states a day, a
     streak and shared meals. A calorie figure, a target, a weight or a
     food from a diary riding along in a field nobody named is the leak
     this cleaner exists to stop, and it would fail in silence.

     AND A READ IS ASKED BY SOMEBODY: their own code and key. That is what
     lets a block mean anything — an unasked-for read of any code was a
     door nothing could shut — and it is what keeps the list of who added
     you, their codes and their names, yours alone. */
  {
    env = { SCHED: kv() };
    const A = 'K7PQ2M4X', B = 'M4XK7PQ2', C = 'Q2M4XK7P', AK = 'a'.repeat(32), BK = 'b'.repeat(32), CK = 'c'.repeat(32);
    const rd = (code, who, key) => hit('GET', '/v1/fuelfr/' + code + (who ? '?by=' + who : ''), { key });
    const td = new Date().toISOString().slice(0, 10);
    const old = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
    let q = await hit('PUT', '/v1/fuelfr/' + A, { body: { n: 'Niko' } });
    ok('fuelfr: a write needs a key', q.status === 401, q.status);
    q = await hit('PUT', '/v1/fuelfr/' + A, { key: AK, body: { n: '  Niko\u0007 ', ac: 215, d: { [td]: 2, [old]: 2, nope: 2, '2026-01-02': 7 }, st: 9, bs: 21, sc: 7, yr: 'AAAA', yv: 'm',
      kcal: 2400, target: 2500, weight: 82, diary: ['Weet-Bix'], ml: [{ n: 'Protein oats', p: 42, c: 61, f: 12, k: 9999, items: ['Oats'] }, { n: '' }, 'x'] } });
    ok('fuelfr: the first write claims the code', q.status === 200, q.status);
    q = await rd(A);
    ok('fuelfr: a read with nobody asking is refused', q.status === 401, q.status);
    q = await rd(A, B, BK);
    ok('fuelfr: and so is one from a code with no record of its own', q.status === 401, q.status);
    await hit('PUT', '/v1/fuelfr/' + B, { key: BK, body: { n: 'Sam', ac: 999 } });
    q = await rd(A, B, AK);
    ok('fuelfr: or a code asking with somebody else\'s key', q.status === 401, q.status);
    q = await rd('ZZZZZZZZ', B, BK);
    ok('fuelfr: a code nobody claimed reads as nobody', q.status === 404, q.status);
    const g = await (await rd(A, B, BK)).json();
    ok('fuelfr: a friend reads a name, a colour, the day as a state, a streak and shared meals', g.n === 'Niko' && g.ac === 215 && g.d[td] === 2 && g.st === 9 && g.bs === 21 && g.ml.length === 1 && JSON.stringify(g.ml[0]) === JSON.stringify({ n: 'Protein oats', p: 42, c: 61, f: 12 }), JSON.stringify(g));
    ok('fuelfr: a day past five weeks, a key that is not a date, or a state that is not one of three is dropped', Object.keys(g.d).length === 1, JSON.stringify(g.d));
    const raw = env.SCHED.m.get('fuelfr:' + A);
    const rec = JSON.parse(raw);
    ok('fuelfr: no loose calorie figure, target, weight or diary food is stored, whatever is sent: exactly the named fields, a day\'s figures (fd) and the thirty days (h) empty unless sent as those, and a shared meal is a name and three figures', JSON.stringify(Object.keys(rec).sort()) === JSON.stringify(['ac', 'at', 'bs', 'd', 'fd', 'h', 'kh', 'ml', 'n', 'st']) && Array.isArray(rec.fd) && rec.fd.length === 0 && Array.isArray(rec.h) && rec.h.length === 0 && JSON.stringify(Object.keys(rec.ml[0])) === JSON.stringify(['n', 'p', 'c', 'f']) && !/Weet|9999|items/.test(raw), raw);
    /* stored and never served is collected for no use: an old app still sends them */
    ok('fuelfr: the streak card, the year of tracked days and which a profile shows are not kept', !/"sc"|"yr"|"yv"|AAAA/.test(raw), raw);
    ok('fuelfr: the key is kept only as its hash', !raw.includes(AK));
    q = await hit('PUT', '/v1/fuelfr/' + A, { key: BK, body: { n: 'Thief' } });
    ok('fuelfr: another key cannot overwrite a claimed code', q.status === 403, q.status);
    q = await hit('PUT', '/v1/fuelfr/' + A, { key: AK, body: { n: '   ' } });
    ok('fuelfr: a record with no name is refused', q.status === 400, q.status);
    ok('fuelfr: a colour that is not a hue reads as the cream', (await (await rd(B, A, AK)).json()).ac === -1);
    q = await hit('PUT', '/v1/fuelfr/' + A + '/follow', { key: BK, body: { f: B } });
    ok('fuelfr: adding someone puts you on their list, proved by your own key', q.status === 200 && JSON.parse(env.SCHED.m.get('fuelff:' + A))[0].f === B);
    ok('fuelfr: and the server notes who you added, so turning off can find you there', JSON.stringify(JSON.parse(env.SCHED.m.get('fuelfo:' + B))) === JSON.stringify([A]));
    ok('fuelfr: they read who added them', (await (await rd(A, A, AK)).json()).fo[0].n === 'Sam');
    {
      const gB = await (await rd(A, B, BK)).json();
      ok('fuelfr: and nobody else does: who added you, their codes and names, is not in anybody else\'s read', !('fo' in gB) && !JSON.stringify(gB).includes('Sam'), JSON.stringify(gB));
    }
    q = await hit('PUT', '/v1/fuelfr/' + A + '/follow', { key: AK, body: { f: B } });
    ok('fuelfr: nobody can add as somebody else', q.status === 403, q.status);
    q = await hit('PUT', '/v1/fuelfr/' + A, { key: AK, body: { n: 'Niko', ml: Array.from({ length: 30 }, (_, i) => ({ n: 'M' + i, p: 9999, c: -5, f: 'x' })) } });
    const g2 = await (await rd(A, B, BK)).json();
    ok('fuelfr: twelve shared meals at most, their figures clamped', g2.ml.length === 12 && g2.ml[0].p === 500 && g2.ml[0].c === 0 && g2.ml[0].f === 0, JSON.stringify(g2.ml.slice(0, 2)));

    /* THE FILTER: a name it refuses is refused whole; a meal it refuses is
       left out and the rest of the record still goes. Whole words, so the
       ordinary words that contain one are not caught */
    q = await hit('PUT', '/v1/fuelfr/' + C, { key: CK, body: { n: 'Sh1t head' } });
    ok('fuelfr: a name the word filter refuses is refused, and nothing is claimed', q.status === 422 && !env.SCHED.m.has('fuelfr:' + C), q.status);
    q = await hit('PUT', '/v1/fuelfr/' + C, { key: CK, body: { n: 'f u c k' } });
    ok('fuelfr: spaced out or in digits it is still refused', q.status === 422, q.status);
    q = await hit('PUT', '/v1/fuelfr/' + C, { key: CK, body: { n: 'Scunthorpe', ml: [{ n: 'Spicy rapeseed noodles', p: 1, c: 2, f: 3 }, { n: 'Bullsh1t bowl', p: 1, c: 2, f: 3 }, { n: 'Niger stew', p: 1, c: 1, f: 1 }] } });
    {
      const gc = await (await rd(C, A, AK)).json();
      ok('fuelfr: a word that only contains one is not caught, and a refused meal is left out of a record that still goes', q.status === 200 && gc.n === 'Scunthorpe' && gc.ml.map((m) => m.n).join('|') === 'Spicy rapeseed noodles|Niger stew', JSON.stringify(gc));
    }

    /* REPORT: a person or one meal, with a reason, from somebody with a
       record. Kept for the developer with what it said at the time, and
       hidden from the reporter from then on */
    q = await hit('POST', '/v1/fuelrep', { key: AK, body: { by: A, c: C, w: 'm', m: 'Niger stew', r: 'offensive' } });
    const repKeys = () => [...env.SCHED.m.keys()].filter((k) => k.startsWith('fuelrep:'));
    {
      const r1 = JSON.parse(env.SCHED.m.get(repKeys()[0]) || 'null');
      ok('fuelrep: a report is kept with who, what it said then, the reason and the reporter', q.status === 200 && repKeys().length === 1 && r1.c === C && r1.n === 'Scunthorpe' && r1.m === 'Niger stew' && r1.ml && r1.ml.p === 1 && r1.r === 'offensive' && r1.by === A, JSON.stringify(r1));
      const ga = await (await rd(C, A, AK)).json(), gb = await (await rd(C, B, BK)).json();
      ok('fuelrep: a reported meal is gone from what the reporter reads, and only for them', ga.ml.map((m) => m.n).join() === 'Spicy rapeseed noodles' && gb.ml.length === 2, [ga.ml, gb.ml]);
    }
    q = await hit('POST', '/v1/fuelrep', { key: AK, body: { by: A, c: C, w: 'n', r: 'harass' } });
    ok('fuelrep: a reported person reads as nobody to the reporter from then on', q.status === 200 && (await rd(C, A, AK)).status === 404 && (await rd(C, B, BK)).status === 200);
    q = await hit('POST', '/v1/fuelrep', { key: BK, body: { by: A, c: C, w: 'n', r: 'spam' } });
    ok('fuelrep: a report needs the reporter\'s own key', q.status === 403, q.status);
    q = await hit('POST', '/v1/fuelrep', { key: AK, body: { by: A, c: C, w: 'n', r: 'because' } });
    ok('fuelrep: a reason that is not one of the four is refused', q.status === 400, q.status);
    {
      const e2 = { SCHED: kv() }, w2 = env; env = e2;
      await hit('PUT', '/v1/fuelfr/' + A, { key: AK, body: { n: 'A' } });
      let last = 0;
      for (let i = 0; i < 51; i++) last = (await hit('POST', '/v1/fuelrep', { key: AK, body: { by: A, c: C, w: 'n', r: 'spam' } })).status;
      ok('fuelrep: fifty reports from one code at most', last === 429 && [...e2.SCHED.m.keys()].filter((k) => k.startsWith('fuelrep:')).length === 50, last);
      env = w2;
    }

    /* THE REVIEWER'S FRIEND: TRYFUEL2 reads for anybody with a record, as
       five weeks of days and two meals, and nothing can write it */
    {
      const D = 'TRYFUEL2';
      const g = await rd(D, B, BK), gd = g.status === 200 ? await g.json() : null;
      const days = gd ? Object.keys(gd.d).sort() : [];
      ok('fuelfr demo: the demo code reads as a made-up person with the last five weeks and two meals', !!gd && /demo/.test(gd.n) && days.length >= 30 && days[days.length - 1] === new Date().toISOString().slice(0, 10) && gd.ml.length === 2 && gd.st > 0, gd && { n: gd.n, days: days.length, last: days[days.length - 1] });
      ok('fuelfr demo: it still needs the reader\'s own code and key', (await rd(D)).status === 401);
      const w1 = await hit('PUT', '/v1/fuelfr/' + D, { key: AK, body: { n: 'Mine now' } }), w2 = await hit('DELETE', '/v1/fuelfr/' + D, { key: AK });
      ok('fuelfr demo: nothing can write or delete it', w1.status === 403 && w2.status === 403 && !env.SCHED.m.has('fuelfr:' + D), [w1.status, w2.status]);
      const f = await hit('PUT', '/v1/fuelfr/' + D + '/follow', { key: BK, body: { f: B } });
      ok('fuelfr demo: adding it answers yes and puts nobody on any list', f.status === 200 && !env.SCHED.m.has('fuelff:' + D) && !JSON.parse(env.SCHED.m.get('fuelfo:' + B) || '[]').includes(D), f.status);
      const r = await hit('POST', '/v1/fuelrep', { key: BK, body: { by: B, c: D, w: 'm', m: 'Overnight oats', r: 'spam' } });
      const g2 = await (await rd(D, B, BK)).json();
      ok('fuelrep demo: reporting its meal is kept like any report and hides the meal from the reporter', r.status === 200 && g2.ml.map((m) => m.n).join() === 'Chicken rice bowl' && [...env.SCHED.m.keys()].some((k) => k.startsWith('fuelrep:') && k.includes(D)), r.status);
      env.SCHED.m.delete('fuelfrhd:' + B);
      for (const k of [...env.SCHED.m.keys()]) if (k.startsWith('fuelrep') && (k.includes(D) || k === 'fuelrepby:' + B)) env.SCHED.m.delete(k);
    }

    /* BLOCK: written with your own key. They cannot read you, cannot add
       you again, and come off your list; you come off theirs */
    await hit('PUT', '/v1/fuelfr/' + B + '/follow', { key: AK, body: { f: A } });
    q = await hit('PUT', '/v1/fuelfr/' + A + '/block', { key: BK, body: { b: B } });
    ok('fuelfr: a block needs the blocker\'s own key', q.status === 403, q.status);
    q = await hit('PUT', '/v1/fuelfr/' + A + '/block', { key: AK, body: { b: B } });
    ok('fuelfr: blocking takes them off your list of who added you, and you off theirs', q.status === 200 && !JSON.parse(env.SCHED.m.get('fuelff:' + A) || '[]').some((x) => x.f === B) && !JSON.parse(env.SCHED.m.get('fuelff:' + B) || '[]').some((x) => x.f === A));
    q = await rd(A, B, BK);
    ok('fuelfr: somebody blocked reads you as nobody', q.status === 404, q.status);
    q = await hit('PUT', '/v1/fuelfr/' + A + '/follow', { key: BK, body: { f: B } });
    ok('fuelfr: and cannot add you again', q.status === 404 && !JSON.parse(env.SCHED.m.get('fuelff:' + A) || '[]').some((x) => x.f === B), q.status);
    ok('fuelfr: while you can still read them, and everybody else can still read you', (await rd(B, A, AK)).status === 200 && (await rd(A, C, CK)).status === 200);

    /* TAKEN DOWN: the developer's lever, a key planted by hand */
    env.SCHED.m.set('fuelban:' + C, '1');
    ok('fuelfr: a profile taken down reads as nobody and cannot write', (await rd(C, B, BK)).status === 404 && (await hit('PUT', '/v1/fuelfr/' + C, { key: CK, body: { n: 'Back' } })).status === 403 && (await hit('PUT', '/v1/fuelfr/' + C + '/follow', { key: BK, body: { f: B } })).status === 404);
    env.SCHED.m.delete('fuelban:' + C);

    /* TURNING OFF IS EVERYTHING: your record, who added you, your name on
       every list you went onto (the server's note and the phone's list
       both), who you blocked, what you hid, and your code on your reports */
    await hit('PUT', '/v1/fuelfr/' + C + '/follow', { key: AK, body: { f: A } });
    /* a list from before the server kept a note: only the phone knows A went onto it */
    const D = 'P7Q2M4XK', DK = 'd'.repeat(32);
    await hit('PUT', '/v1/fuelfr/' + D, { key: DK, body: { n: 'Dee' } });
    env.SCHED.m.set('fuelff:' + D, JSON.stringify([{ f: A, n: 'Niko', at: 1 }]));
    q = await hit('DELETE', '/v1/fuelfr/' + A, { key: BK });
    ok('fuelfr: only the key that claimed it can delete it', q.status === 403, q.status);
    q = await hit('DELETE', '/v1/fuelfr/' + A, { key: AK, body: { l: [D, 'nope'] } });
    {
      const left = [...env.SCHED.m.keys()].filter((k) => k.endsWith(':' + A));
      const onLists = [...env.SCHED.m.entries()].filter(([k, v]) => /^fuelff:/.test(k) && JSON.parse(v).some((x) => x.f === A)).map(([k]) => k);
      const reps = repKeys().map((k) => JSON.parse(env.SCHED.m.get(k)));
      ok('fuelfr: turning friends off takes the record and every list of yours away', q.status === 200 && !left.length, left);
      ok('fuelfr: and your name off every list you went onto, the noted ones and the ones only your phone knew', !onLists.length, onLists);
      ok('fuelfr: and your code off the reports you made, which stay for their ninety days', reps.length === 2 && reps.every((r) => !('by' in r) && r.c === C), JSON.stringify(reps));
    }
  }

  /* LIFT FRIENDS REACH FUEL2: Solva sends its own friend code and its
     friends' codes with the pairing record; FUEL2 proves which Solva account
     it is with the pairing code, and a list of Solva codes comes back as the
     FUEL2 codes of those who have it. A claim with no pairing is dropped. */
  {
    env = { SCHED: kv() };
    const PC = 'P2Q3R4S5', PK = 'c'.repeat(32), LME = 'L2M3N4P5', LFR = 'F2G3H4J5', LX = 'X2Y3Z4W5';
    const FA = 'A2B3C4D5', FAK = 'd'.repeat(32), FB = 'B2C3D4E5', FBK = 'e'.repeat(32);
    let q = await hit('PUT', '/v1/fuel/' + PC, { key: PK, body: { days: {}, me: LME, fr: [LFR, LX, LME, 'nope', LFR] } });
    let g = await (await hit('GET', '/v1/fuel/' + PC)).json();
    ok('fuel: the pairing carries your Solva code and your friends codes, cleaned', q.status === 200 && g.me === LME && JSON.stringify(g.fr) === JSON.stringify([LFR, LX]), g);
    await hit('PUT', '/v1/fuelfr/' + FA, { key: FAK, body: { n: 'Friend', pc: PC } });
    ok('fuelfr: a pairing code ties the FUEL2 record to its Solva account', env.SCHED.m.get('fuellc:' + LME) === FA && JSON.parse(env.SCHED.m.get('fuelfr:' + FA)).lc === LME);
    await hit('PUT', '/v1/fuelfr/' + FB, { key: FBK, body: { n: 'Spoof', pc: 'Q2Q2Q2Q2' } });
    ok('fuelfr: a pairing code that names nobody ties nothing', !JSON.parse(env.SCHED.m.get('fuelfr:' + FB)).lc && env.SCHED.m.get('fuellc:' + LME) === FA);
    const kv0 = JSON.stringify([...env.SCHED.m.entries()]);
    q = await hit('POST', '/v1/fuellc', { body: { l: [LME, LX, 'bad'] } });
    g = await q.json();
    ok('fuellc: the list of Solva friends asked about is not kept: the store is byte for byte what it was', JSON.stringify([...env.SCHED.m.entries()]) === kv0);
    ok('fuellc: Solva codes come back as the FUEL2 codes of those who have it, nothing more', q.status === 200 && JSON.stringify(g.m) === JSON.stringify({ [LME]: FA }), g);
    q = await hit('POST', '/v1/fuellc', { body: { l: 'x' } });
    ok('fuellc: a list that is not one is refused', q.status === 400, q.status);
    await hit('DELETE', '/v1/fuelfr/' + FA, { key: FAK });
    ok('fuelfr: turning friends off takes the Solva link with it', !env.SCHED.m.has('fuellc:' + LME));
  }

  /* ── SHARED PRODUCTS BY NAME: the list the app searches on the phone ── */
  {
    env = { SCHED: kv() };
    const food = (n) => ({ n, br: 'Tubco', per: { g: 100, p: 80, c: 5, f: 5 }, sv: [{ n: '1 serving', m: 0.3 }] });
    const names = async () => (await (await hit('GET', '/v1/foods')).json()).f.map((x) => x.c + ' ' + x.n).sort().join();
    /* one stored before there was a list, one damaged, and a neighbour's key */
    env.SCHED.m.set('food:9300000000011', JSON.stringify(food('Old whey')));
    env.SCHED.m.set('food:9300000000028', '{broken');
    env.SCHED.m.set('foodip:x:2026', '3');
    ok('foods: the list holds what was shared before it existed, and a damaged one costs only itself', await names() === '9300000000011 Old whey', await names());
    await hit('POST', '/v1/food/9300000000035', { body: food('New whey') });
    await hit('POST', '/v1/food/9300000000011', { body: food('Fixed whey') });
    ok('foods: one just shared is on it, and a fix replaces its own row', await names() === '9300000000011 Fixed whey,9300000000035 New whey', await names());
    /* two phones writing at once can lose a row; a day later it is built again */
    env.SCHED.m.set('foodix', JSON.stringify({ at: Date.now() - 90000e3, f: [] }));
    ok('foods: a day old, it is built again from the products themselves', await names() === '9300000000011 Fixed whey,9300000000035 New whey', await names());
  }

  /* ── THE MAKER'S PAGE: totals, for one key, and nobody by name ── */
  {
    env = { SCHED: kv() };
    const OW = '4ADG5X5C', OK = 'a'.repeat(32), A = 'AAAA2222', B = 'BBBB3333', C = 'CCCC4444', now = Date.now(), day = (n) => new Date(now + n * 864e5).toISOString().slice(0, 10), mon = '2026-12-21';
    const tr = (w, kg) => ({ m: mon, w8: [...Array(7).fill([0, 0, 0, 0]), [w, 10, 80, kg]], c30: [0, 0, 0, 0], p30: [0, 0, 0, 0], cw: [0, 0, 0, 0], pw: [0, 0, 0, 0], hv: 100 });
    const put = (c, k, s, n) => hit('PUT', '/v1/lift/' + c, { key: k, body: { n: n || 'Zebra', s } });
    const at = '/v1/owner?d=' + day(0) + '&m=' + mon + '&d0=' + (now - 1000) + '&m0=' + (now - 1000);
    let q = await hit('GET', at, { key: OK }); ok('owner: with no maker on the server nobody gets in', q.status === 403, q.status);
    await put(OW, OK, { tot: 40, vt: 200000, wo30: 12, vol30: 60000, pr30: 3, last: day(0), tr: tr(2, 9000), lv: now - 6e5, lx: now + 6e5 }, 'Maker');
    await put(A, 'b'.repeat(32), { tot: 900, vt: 6000000, wo30: 10, vol30: 50000, pr30: 1, last: '2026-12-22', tr: tr(3, 11000) });
    await put(B, 'c'.repeat(32), { wo30: 5, vol30: 20000, last: '2026-11-01', tr: { ...tr(4, 5000), m: '2026-10-26' } });
    /* one from before any of this: no figures on the key, no first day */
    env.SCHED.m.set('lift:' + C, JSON.stringify({ kh: 'x', n: 'Oldest', at: 5, s: { wo30: 7, vol30: 10000, last: '2026-12-21' } })); env.SCHED.m.set('liftf:' + C, '[]');
    for (const [k, st] of [['', 401], ['b'.repeat(32), 403], ['zz', 401]]) { q = await hit('GET', at, k ? { key: k } : {}); ok('owner: refused to ' + (k ? k.slice(0, 2) : 'no key'), q.status === st, q.status); }
    q = await hit('GET', at, { key: OK }); const o = await q.json();
    ok('owner: people, and the new ones; one from before it was counted is a person and never a new one', o.people === 4 && o.newDay === 3 && o.newWeek === 3, o);
    ok('owner: workouts and weight, all time where the phone has said, the last thirty days where it has not', o.wo === 40 + 900 + 5 + 7 && o.kg === 200000 + 6000000 + 20000 + 10000 && o.wo30 === 34 && o.kg30 === 140000, o);
    ok('owner: this week is only from phones that are on this week', o.woWeek === 5 && o.kgWeek === 20000, o);
    ok('owner: who trained, and who is training now', o.today === 1 && o.week === 3 && o.live === 1 && o.pr30 === 4, o);
    ok('owner: no name and no code comes back', !/Zebra|Maker|Oldest|AAAA|4ADG/.test(JSON.stringify(o)));
    const c0 = JSON.parse(env.SCHED.m.get('lift:' + A)).c; await put(A, 'b'.repeat(32), { tot: 901 }); await put(C, 'd'.repeat(32), {});
    ok('owner: a second write does not make somebody new', c0 > 0 && JSON.parse(env.SCHED.m.get('lift:' + A)).c === c0);
    q = await (await hit('GET', '/v1/lift/' + A)).json(); ok('owner: when they joined is not on what a friend reads', !('c' in q), Object.keys(q));
  }

  /* ── THE GIFT: one code, one phone, for good ── */
  {
    env = { SCHED: kv(), GIFT_KOI: require('crypto').createHash('sha256').update('KOITESTTESTTEST').digest('hex') };
    const gift = async (c, k) => (await hit('POST', '/v1/gift', { key: k, body: { c } })).status;
    ok('gift: a wrong code, an empty one and one with no key are refused, and nothing is kept', await gift('KOI-NOPE', KEY) === 403 && await gift('', KEY) === 403 && await gift('KOI-TEST-TEST-TEST', '') === 401 && env.SCHED.m.size === 0);
    ok('gift: the right one opens it however it is typed, and the same phone may ask again', await gift('koi test-test TEST', KEY) === 200 && await gift('KOI-TEST-TEST-TEST', KEY) === 200);
    ok('gift: and nobody after it can', await gift('KOI-TEST-TEST-TEST', 'c'.repeat(32)) === 409);
    ok('gift: what is kept is a hash and not the phone\'s own number', [...env.SCHED.m.values()].every((v) => /^[0-9a-f]{64}$/.test(v)) && ![...env.SCHED.m.values()].includes(KEY));
  }

  /* ── SOLVA ACCOUNTS ───────────────────────────────────────────
     Real tokens, signed here with keys made here, and the real worker
     asking "Apple" and "Google" for them. Nothing about a sign-in that
     should not be believed makes a noise in production: it lets somebody
     in, and the first anybody hears of it is their workouts on another
     person's phone. So every way of being wrong is tried on its own. */
  {
    const { LiveHub } = await import('file://' + path.resolve(__dirname, '..', 'worker', 'index.js'));
    const C = require('crypto'), sha = (t) => C.createHash('sha256').update(t).digest('hex'), b64 = (x) => Buffer.from(x).toString('base64url');
    const mk = (kid) => { const k = C.generateKeyPairSync('rsa', { modulusLength: 2048 }); return { kid, priv: k.privateKey, jwk: Object.assign(k.publicKey.export({ format: 'jwk' }), { kid, use: 'sig', alg: 'RS256' }) }; };
    const A = mk('apple1'), A2 = mk('apple2'), G = mk('goog1'), X = mk('apple1');
    const GID = '123-abc.apps.googleusercontent.com', now = () => Math.floor(Date.now() / 1000);
    /* the number a press is made for is good once, so there is a new one after every sign-in that worked */
    let nonce = 'ab'.repeat(32); const turn = () => { nonce = C.randomBytes(32).toString('hex'); };
    const tok = (k, b, h) => { const t = b64(JSON.stringify(Object.assign({ alg: 'RS256', kid: k.kid }, h))) + '.' + b64(JSON.stringify(b)); return t + '.' + C.sign('RSA-SHA256', Buffer.from(t), k.priv).toString('base64url'); };
    const ap = (o) => Object.assign({ iss: 'https://appleid.apple.com', aud: 'com.nikorapullin.lift', exp: now() + 600, iat: now(), sub: '001.sam', nonce: sha(nonce) }, o);
    const gg = (o) => Object.assign({ iss: 'https://accounts.google.com', aud: GID, exp: now() + 3600, iat: now(), sub: '117', nonce: sha(nonce) }, o);
    const store = () => { const m = new Map(); return { m, /* a copy, and not at once, as the real one does: handing back the thing itself hid two phones saving over each other */ get: async (k) => { await new Promise(setImmediate); return structuredClone(m.get(k)); }, put: async (k, v) => { if (typeof k === 'object') Object.keys(k).forEach((q) => m.set(q, structuredClone(k[q]))); else m.set(k, structuredClone(v)); }, delete: async (k) => { m.delete(k); }, deleteAll: async () => { m.clear(); } }; };
    const hubs = new Map(), ns = { idFromName: (n) => n, get: (id) => { if (!hubs.has(id)) { const st = store(); hubs.set(id, { st, h: new LiveHub({ storage: st }) }); } return { fetch: (u, i) => hubs.get(id).h.fetch(new Request(u, i)) }; } };
    const real = globalThis.fetch, went = []; let keys = [A.jwk], down = false;
    globalThis.fetch = async (u, i) => { u = String(u); went.push([u, i && i.body]); if (down) throw new Error('down');
      if (u.includes('appleid.apple.com/auth/keys')) return new Response(JSON.stringify({ keys })); if (u.includes('googleapis.com/oauth2/v3/certs')) return new Response(JSON.stringify({ keys: [G.jwk] }));
      if (u.endsWith('/auth/token')) return new Response(JSON.stringify({ refresh_token: 'rt-sam' })); if (u.endsWith('/auth/revoke')) return new Response('', { status: 200 }); return new Response('', { status: 404 }); };
    env = { SCHED: kv(), LIVE: ns };
    const raw = (m, p, o = {}) => worker.fetch(new Request('https://w.dev' + p, { method: m, headers: Object.assign({ Origin: 'capacitor://localhost' }, o.t ? { Authorization: 'Bearer ' + o.t } : {}), body: o.body }), env);
    const inn = async (p, jwt, n, code) => { const q = await raw('POST', '/v1/acct/in', { body: JSON.stringify({ p, jwt, nonce: n === undefined ? nonce : n, code }) }); if (q.status === 200) turn(); return { s: q.status, b: await q.json() }; };
    ok('account: the app is told which buttons will work, and Google is off until its ID is set', await (await raw('GET', '/v1/acct')).text() === '{"a":1,"g":""}');
    ok('account: with no Google ID a Google token is refused, however good', (await inn('g', tok(G, gg()))).s === 401);
    env.GOOGLE_IOS = GID; ok('account: and once it is, the app is given it', (await (await raw('GET', '/v1/acct')).json()).g === GID);
    let one = await inn('a', tok(A, ap())); const T = one.b.id + '.' + one.b.t;
    ok('account: a token Apple signed for this app is signed in', one.s === 200 && /^[0-9a-f]{64}\.[0-9a-f]{64}$/.test(T) && one.b.rev === 0 && one.b.n === 0 && one.b.p === 'a', JSON.stringify(one));
    const bad = { 'signed by somebody else under Apple\u2019s key name': tok(X, ap()), 'made for another app': tok(A, ap({ aud: 'com.other.app' })), 'out of date': tok(A, ap({ exp: now() - 5 })), 'dated tomorrow': tok(A, ap({ iat: now() + 86400 })), 'from somebody who is not Apple': tok(A, ap({ iss: 'https://evil.example' })),
      'answering another press': tok(A, ap({ nonce: sha('other') })), 'carrying the bare number instead of its hash': tok(A, ap({ nonce })), 'with nobody in it': tok(A, ap({ sub: '' })), 'that says it needs no signature': b64('{"alg":"none","kid":"apple1"}') + '.' + b64(JSON.stringify(ap())) + '.', 'with its middle changed': tok(A, ap()).split('.').map((x, i) => i === 1 ? b64(JSON.stringify(ap({ sub: '002.eve' }))) : x).join('.'),
      'signed with a secret instead of a key': (() => { const t = b64('{"alg":"HS256","kid":"apple1"}') + '.' + b64(JSON.stringify(ap())); return t + '.' + C.createHmac('sha256', JSON.stringify(A.jwk)).update(t).digest('base64url'); })(), 'that is not a token': 'hello', 'that is empty': '', 'that is Google\u2019s, pressed as Apple': tok(G, gg()) };
    for (const k of Object.keys(bad)) { const q = await inn('a', bad[k]); ok('account: refused, one ' + k, q.s === 401 && !q.b.t, JSON.stringify(q)); }
    ok('account: refused, one with no number to answer', (await inn('a', tok(A, ap()), '')).s === 401 && (await inn('a', tok(A, ap()), null)).s === 401);
    ok('account: refused, a button that is neither', (await inn('x', tok(A, ap()))).s === 400 && (await raw('POST', '/v1/acct/in', { body: 'nonsense' })).status === 400);
    const g1 = await inn('g', tok(G, gg())); ok('account: Google\u2019s is signed in too, and is its own account', g1.s === 200 && g1.b.p === 'g' && g1.b.id !== one.b.id);
    ok('account: Google\u2019s other way of writing its own name is the same account', (await inn('g', tok(G, gg({ iss: 'accounts.google.com' })))).b.id === g1.b.id);
    ok('account: the same number from Apple and from Google are two people', (await inn('a', tok(A, ap({ sub: '117' })))).b.id !== g1.b.id);
    /* SAVING */
    const put = async (t, base, o, n) => { const q = await raw('PUT', '/v1/acct/me?base=' + base + '&n=' + (n || 0), { t, body: typeof o === 'string' ? o : JSON.stringify(o) }); return { s: q.status, b: await q.json() }; };
    const get = async (t, rev) => { const q = await raw('GET', '/v1/acct/me' + (rev ? '?rev=' + rev : ''), { t }); return { s: q.status, b: await q.json(), h: q.headers }; };
    let q = await get(T); ok('account: a new one is empty', q.s === 200 && q.b.o === null && q.b.rev === 0, JSON.stringify(q.b));
    q = await put(T, 0, { wo: [{ id: 'w1', n: 'Push \u2019 caf\u00e9 \ud83d\ude00' }] }, 1); ok('account: a save is taken', q.s === 200 && q.b.rev === 1 && q.b.n === 1);
    q = await get(T); ok('account: and read back exactly, odd letters too, by the app\u2019s own origin and never kept in a cache', q.b.o.wo[0].n === 'Push \u2019 caf\u00e9 \ud83d\ude00' && q.h.get('access-control-allow-origin') === 'capacitor://localhost' && q.h.get('cache-control') === 'no-store', JSON.stringify(q.b));
    q = await get(T, 1); ok('account: a phone that already has it is told so and sent nothing', q.b.same === 1 && !('o' in q.b));
    const two = await inn('a', tok(A, ap())), T2 = two.b.id + '.' + two.b.t; ok('account: a second phone is the same account, with its workouts, on a key of its own', two.b.id === one.b.id && two.b.t !== one.b.t && two.b.n === 1 && (await get(T2)).b.o.wo[0].id === 'w1');
    q = await put(T2, 1, { wo: [{ id: 'w1' }, { id: 'w2' }] }, 2); const late = await put(T, 1, { wo: [{ id: 'w1' }] }, 1);
    ok('account: a phone saving over what another has just saved is turned away, and nothing is lost', q.s === 200 && late.s === 409 && late.b.rev === 2 && (await get(T)).b.o.wo.length === 2, JSON.stringify(late));
    const long = { wo: Array.from({ length: 9000 }, (_, i) => ({ id: 'w' + i, n: 'Strength \u2019 ' + 'x'.repeat(100) })) }; q = await put(T, 2, long, 9000);
    const box = hubs.get('acct:' + one.b.id).st.m, partsBig = [...box.keys()].filter((k) => k[0] === 'r').length;
    ok('account: years of workouts are kept in parts small enough to store, and come back whole', q.s === 200 && partsBig > 2 && [...box.values()].every((v) => typeof v !== 'string' || v.length <= 400000) && JSON.stringify((await get(T)).b.o) === JSON.stringify(long), partsBig);
    q = await put(T, 3, { wo: [] }, 0); ok('account: a smaller one after it leaves no old parts behind', q.s === 200 && [...box.keys()].filter((k) => k[0] === 'r').length === 1 && JSON.stringify((await get(T)).b.o) === '{"wo":[]}');
    ok('account: what is not a record, or is cut short, is refused', (await put(T, 4, 'hello')).s === 400 && (await put(T, 4, '{"wo":[')).s === 400 && (await put(T, 4, '')).s === 400);
    ok('account: one over the ceiling is refused whole, even when it ends on a bracket', (await put(T, 4, '{' + '\u20ac}'.repeat(1600000) + '}')).s === 413 && (await get(T)).b.rev === 4);
    /* TWO PHONES AT THE VERY SAME MOMENT: one is told to put the two together, and is never told yes over the other */
    { const n0 = nonce, same = tok(A, ap()), first = await inn('a', same, n0), re = await inn('a', same, n0); ok('account: a sign-in works once: the same one sent again by anybody is refused', first.s === 200 && re.s === 401 && !re.b.t, JSON.stringify(re)); }
    { const m0 = (await inn('a', tok(A, ap({ sub: '009.race' })))).b, m1 = (await inn('a', tok(A, ap({ sub: '009.race' })))).b, a = m0.id + '.' + m0.t, b = m1.id + '.' + m1.t; ok('account: when it was made comes with it, so one deleted and made again can be told apart', m0.c > 1e12 && m0.c === m1.c, [m0.c, m1.c]); let both = 0, lost = 0;
      for (let i = 0; i < 12; i++) { const r = (await get(a)).b.rev, z = await Promise.all([put(a, r, { wo: [{ id: 'a' + i }] }, 1), put(b, r, { wo: [{ id: 'b' + i }] }, 1)]), said = z.filter((x) => x.s === 200).length; if (said !== 1) both++; const at = (await get(a)).b, id = z[0].s === 200 ? 'a' + i : 'b' + i; if (at.rev !== r + 1 || at.o.wo[0].id !== id) lost++; }
      ok('account: two phones saving at the same moment: one is taken, the other is turned away, and the one taken is the one kept', !both && !lost, [both, lost]);
      const dev = hubs.get('acct:' + m0.id).st.m.get('a').dev.length, r1 = (await get(a)).b.rev, tk = tok(A, ap({ sub: '009.race' })), z = await Promise.all([put(a, r1, { wo: [] }, 0), inn('a', tk)]); ok('account: and one signing in as another saves is not thrown out by it', z[0].s === 200 && z[1].s === 200 && hubs.get('acct:' + m0.id).st.m.get('a').dev.length === dev + 1 && (await get(z[1].b.id + '.' + z[1].b.t)).s === 200);
      const box9 = hubs.get('acct:' + m0.id).st.m, h9 = box9.get('a'), day = Math.floor(Date.now() / 864e5); box9.set('a', Object.assign({}, h9, { w: [day, 500] })); const r2 = (await get(a)).b.rev, no = await put(a, r2, { wo: [] }, 0); box9.set('a', Object.assign({}, box9.get('a'), { w: [day - 1, 500] })); const yes = await put(a, r2, { wo: [] }, 0);
      ok('account: five hundred saves in a day is the end of it until the next', no.s === 429 && yes.s === 200, [no.s, yes.s]); await raw('DELETE', '/v1/acct/me', { t: a }); }
    /* WHAT IT WAS, KEPT A WHILE, so a bad save can be undone. Nobody is told of it */
    { const RN = Date.now, at = (d) => { Date.now = () => RN() + d * 864e5; }, tk = (d) => tok(A, ap({ sub: '010.old', exp: now() + 9e6, iat: now() - 60 })), m0 = (await inn('a', tk())).b, t = m0.id + '.' + m0.t, stm = hubs.get('acct:' + m0.id).st.m, list = async () => (await (await raw('GET', '/v1/acct/me?old=all', { t })).json()).h, some = (n, q) => ({ wo: Array.from({ length: n }, (_, i) => ({ id: q + i })) });
      await put(t, 0, some(10, 'a'), 10); await put(t, 1, some(11, 'a'), 11); ok('account: two saves on one day keep nothing extra', (await list()).length === 0);
      await put(t, 2, some(2, 'b'), 2); let l = await list(); const o = await (await raw('GET', '/v1/acct/me?old=2', { t })).json(); ok('account: A SAVE THAT TAKES THREE WORKOUTS OR MORE AWAY leaves what was there before it to go back to', l.length === 1 && l[0].rev === 2 && l[0].n === 11 && o.o.wo.length === 11 && (await get(t)).b.o.wo.length === 2, JSON.stringify(l));
      for (let d = 1; d <= 7; d++) { at(d); await put(t, 2 + d, some(2 + d, 'c'), 2 + d); } Date.now = RN; l = await list(); ok('account: and the last of each day it was used, five of them, the oldest going first', l.length === 5 && l.map((x) => x.rev).join() === '9,8,7,6,5' && [...stm.keys()].filter((k) => k[0] === 'h').length === 5, JSON.stringify(l.map((x) => x.rev)));
      ok('account: which only a key to that account opens, and which go when it is deleted', (await raw('GET', '/v1/acct/me?old=9', { t: one.b.id + '.' + m0.t })).status === 401 && (await raw('DELETE', '/v1/acct/me', { t })).status === 200 && stm.size === 0); }
    /* WHO MAY READ IT */
    const other = g1.b.id + '.' + g1.b.t;
    ok('account: nobody reads it with no key, a wrong key, or their own key on its name', (await get('')).s === 401 && (await get(one.b.id + '.' + '0'.repeat(64))).s === 401 && (await get(one.b.id + '.' + g1.b.t)).s === 401 && (await put(one.b.id + '.' + g1.b.t, 4, { wo: [] })).s === 401 && (await raw('DELETE', '/v1/acct/me', { t: one.b.id + '.' + g1.b.t })).status === 401 && (await get(other)).b.o === null);
    const kept = JSON.stringify([...hubs.values()].map((x) => [...x.st.m]));
    ok('account: neither their number nor any phone\u2019s key is kept as it is', !kept.includes('001.sam') && !kept.includes(one.b.t) && !kept.includes(two.b.t) && kept.includes(sha(one.b.t)) && ![...hubs.keys()].join().includes('sam'));
    await raw('POST', '/v1/acct/out', { t: T2 }); ok('account: signing out ends that phone\u2019s key and no other', (await get(T2)).s === 401 && (await get(T)).s === 200);
    /* THE KEYS THEY SIGN WITH CHANGE, and are asked for again */
    const asked = went.filter((x) => /auth\/keys/.test(x[0])).length; ok('account: Apple\u2019s keys are asked for once and not for every press', asked === 1, asked);
    const RD = Date.now; keys = [A2.jwk]; Date.now = () => RD() + 120000; const nw = await inn('a', tok(A2, ap())); Date.now = RD; ok('account: a key that is new is fetched', nw.s === 200 && nw.b.id === one.b.id, JSON.stringify(nw));
    Date.now = () => RD() + 864e5; down = true; const off = await inn('a', tok(A2, ap({ exp: now() + 9e4, iat: now() }))); Date.now = RD; down = false; ok('account: when Apple cannot be reached it says so, rather than calling somebody a stranger', off.s === 502, JSON.stringify(off));
    /* DELETING */
    q = await raw('DELETE', '/v1/acct/me', { t: T }); ok('account: deleting it leaves nothing at all, and says Apple was not told while no key is set', q.status === 200 && (await q.json()).told === false && box.size === 0 && (await get(T)).s === 401);
    const again = await inn('a', tok(A2, ap())); ok('account: signing in after that is a new, empty account', again.s === 200 && again.b.rev === 0 && again.b.n === 0);
    const ec = C.generateKeyPairSync('ec', { namedCurve: 'P-256' }); Object.assign(env, { APPLE_TEAM: 'TEAM123456', APPLE_SI_KID: 'KID1234567', APPLE_SI_KEY: ec.privateKey.export({ format: 'pem', type: 'pkcs8' }) });
    const tl = await inn('a', tok(A2, ap()), nonce, 'code-1'), ex = went.filter((x) => /auth\/token$/.test(x[0])).pop(), sec = ex && new URLSearchParams(ex[1]).get('client_secret').split('.');
    ok('account: with Apple\u2019s key set the one-time code is changed for a token, in a secret Apple can check', sec && C.verify('sha256', Buffer.from(sec[0] + '.' + sec[1]), { key: ec.publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(sec[2], 'base64url')) && JSON.parse(Buffer.from(sec[1], 'base64url')).sub === 'com.nikorapullin.lift' && new URLSearchParams(ex[1]).get('code') === 'code-1');
    q = await raw('DELETE', '/v1/acct/me', { t: tl.b.id + '.' + tl.b.t }); const rv = went.filter((x) => /auth\/revoke$/.test(x[0])).pop();
    ok('account: and deleting the account tells Apple', (await q.json()).told === true && rv && new URLSearchParams(rv[1]).get('token') === 'rt-sam');
    env = { SCHED: kv() }; ok('account: a server with nowhere to keep one offers no button', (await (await raw('GET', '/v1/acct')).json()).a === 0 && (await inn('a', tok(A2, ap()))).s === 503);
    globalThis.fetch = real;
  }

  console.log('\n  ' + pass + ' passed, ' + fail + ' failed\n');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
