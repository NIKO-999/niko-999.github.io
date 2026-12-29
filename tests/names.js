/* ═══════════════════════════════════════════════════════════════
   NAMES — the collision guard.

   Three functions and two CSS classes have been silently clobbered in
   this project's history: clock(), pick(), .live and .grid. None of them
   threw. A duplicate declaration REPLACES, so the symptom turns up
   screens away from the cause — pick() shipped broken across five
   deploys before anybody clicked a vision tile.

   CLAUDE.md answers this with "grep before adding a name", which is a
   discipline. These are the checks. Static, no browser, run first.

   ON WHAT IS NOT HERE. The CSS half of that history — .live and .grid —
   is not statically decidable. Both are real shared classes; the bug was
   the backtesting screen reusing the NAME for something else, and no
   parser can tell an intended instance of a component from a collision
   with it. What catches that is measuring the rendered box, which is
   what the gauntlet's geometry checks and bt.js's swatch assertion do.
   A static check here that tried would have to flag every legitimate
   reuse of .side, .metric and .drop, and a check that cries wolf on
   correct code is worse than no check.
   ═══════════════════════════════════════════════════════════════ */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('  ok  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? '\n      ' + extra : '')); }
};

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* An app is its markup plus whatever script it loads beside it. Four of
   these are a single file with the code inline; schedule/ is a folder,
   because it is standalone rather than a consumer of the shell and its
   script is not something the other apps could ever share. Listing the
   FILES rather than the file is what lets a check see all of an app —
   a hardcoded list has silently skipped what was not in it twice in
   this repo's history, and both times the suite went green. */
const APPS = [
  ['trading/index.html'],
  ['days/index.html'],
  ['jade/index.html'],
  ['orrery/index.html'],
  ['schedule/index.html', 'schedule/app.js'],
  /* alignment/ joined the day it shipped, which is this file's own rule
     and the one days/ was written to enforce: it shipped with a
     var(--ink-on) whose token it had not brought across, an invalid
     declaration does not fall back, it inherits, and the chip ran at
     1.74:1 looking entirely deliberate. This check finds that in a
     tenth of a second where a browser test takes four minutes. */
  ['alignment/index.html'],
  /* cadence/ joined the day it shipped: one file, its own :root. */
  ['cadence/index.html'],
  /* cadence/about/ is the app's site: a static page, its own :root. */
  ['cadence/about/index.html'],
  ['fuel2/about/index.html'],
  ['solva/index.html', 'solva/site.css', 'solva/site.js'],
  ['solva/world.html', 'solva/kit.js', 'solva/kit.css', 'solva/stage.css'],
  /* natal/ joined the day it shipped: the birth-chart PWA. Standalone,
     not a shell consumer; its tokens live in natal/css/style.css. */
  ['natal/index.html', 'natal/css/style.css', 'natal/js/app.js', 'natal/js/engine.js', 'natal/js/wheel.js', 'natal/js/sky.js'],
  /* lift/ joined the day it shipped: the workout log, one file. */
  ['lift/index.html'],
  /* doors/ joined the day it shipped: the encounters log, one file. */
  ['doors/index.html'],
  /* fuel2/ joined the day it shipped: Lift's twin for food, one file. */
  ['fuel2/index.html'],
  /* gxt/ joined the day it shipped: the backtest journal, one file. */
  ['gxt/index.html'],
  /* svc/ joined the day it shipped: the session timer, one file, its own :root. */
  ['svc/index.html'],
];
const NAMED = (app) => app[0];
const MARKUP = (app) => app.filter(f => f.endsWith('.html'));

/* The inline <script> only, so markup containing the word "function" is
   not mistaken for code. */
const scriptOf = (src) => {
  const out = [];
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(src))) out.push({ body: m[1], at: src.slice(0, m.index).split('\n').length });
  return out;
};

/* ── THE OUTERMOST LEVEL, WHICH IS NOT ALWAYS COLUMN ZERO ──
   A `const x` inside a function is a local and shadows nothing; one at
   the run's own outer level is its only x, and a second silently wins.

   This read column zero for its whole life, and schedule/app.js is
   five thousand lines inside a single IIFE — so every name in the
   largest file in this repo sat at column 2 and none of them was ever
   looked at. It let through exactly the bug it exists for: a second
   scLum and a second scRatio written four hundred lines above the pair
   the friends board already had, silently replacing them. The suite
   was green and the check was running.

   So a wrapped run is opened and read at ITS indent, taken from the
   first real line inside rather than assumed — jade's IIFE holds its
   body at column zero and schedule's at two, and guessing either way
   round reports every local in the other.

   AND A WRAPPED RUN IS ITS OWN SCOPE. Both `trading` and `days` carry
   a small wrapped pre-paint script beside a large unwrapped one, and
   each pair declares `phone`. Those two cannot collide — that is what
   the wrapper is for — so the wrapped runs are compared against
   themselves alone and only the unwrapped ones share a namespace. */
const scopeOf = (body) => {
  const t = body.replace(/\/\*[\s\S]*?\*\//g, '').trim().replace(/^'use strict';/, '').trim();
  const wrapped =
    (/^\(\s*(?:async\s+)?function\s*\(/.test(t) || /^\(\s*(?:async\s+)?\(\s*\)\s*=>/.test(t))
    && /\}\s*\)\s*\(\s*\)\s*;?\s*$/.test(t);
  if (!wrapped) return { indent: 0, own: false };
  /* comments go first, lines kept: the second line of a block comment has no
     star in front of it here, so it was read as the first line of code, three
     columns in, and not one name in lift/ was ever looked at. A second lfIcon
     went in over the first and this said all green. */
  const lines = body.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, '')).split('\n');
  let i = lines.findIndex((l) => /^\s*\(\s*(?:async\s+)?(?:function|\()/.test(l));
  for (i++; i < lines.length; i++) {
    const l = lines[i];
    if (!l.trim() || /^\s*(?:'use strict';|\/[/*]|\*)/.test(l)) continue;
    return { indent: l.match(/^\s*/)[0].length, own: true };
  }
  return { indent: 0, own: true };
};
const topLevel = (body, at) => {
  const found = [];
  const pad = ' '.repeat(scopeOf(body).indent);
  body.split('\n').forEach((ln, i) => {
    if (!ln.startsWith(pad) || /^\s/.test(ln.slice(pad.length))) return;
    const rest = ln.slice(pad.length);
    const m = rest.match(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/)
           || rest.match(/^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/);
    if (m) found.push([m[1], at + i]);
  });
  return found;
};

/* Every run of code an app carries: the inline <script>s of its markup,
   and the whole of any .js file it loads. */
const codeOf = (app) => app.flatMap(f =>
  f.endsWith('.js') ? [{ body: read(f), at: 1, file: f }]
                    : scriptOf(read(f)).map(s => ({ ...s, file: f })));

/* ── 1. one name, declared twice in a file ─────────────────────── */
for (const app of APPS) {
  /* One namespace for everything sharing the global, and one per
     wrapped run — which is the only reason a wrapper is worth having. */
  const shared = new Map();
  const dupes = [];
  const collect = (into, body, at) => {
    for (const [name, line] of topLevel(body, at))
      into.set(name, (into.get(name) || []).concat(line));
  };
  for (const run of codeOf(app)) {
    if (scopeOf(run.body).own) {
      const own = new Map();
      collect(own, run.body, run.at);
      dupes.push(...[...own].filter(([, ls]) => ls.length > 1));
    } else collect(shared, run.body, run.at);
  }
  dupes.push(...[...shared].filter(([, ls]) => ls.length > 1));
  ok(`${NAMED(app)}: no name declared twice at the top level`, dupes.length === 0,
     dupes.map(([n, ls]) => `${n} declared at lines ${ls.join(' and ')} — `
       + 'the second silently replaces the first').join('\n      '));
}

/* ── 2. the shell stays wrapped ─────────────────────────────────
   shell.js is a classic script, so anything it declared at the true top
   level would share one global scope with both apps — and both apps
   already declare KEY, readStore, writeStore and mode. Two `const KEY`
   in that scope is not a subtle bug, it is a SyntaxError that takes the
   whole page down.

   What makes that safe today is one line: the file's body lives inside
   an IIFE. That wrapper is load-bearing and looks like decoration, which
   is exactly the kind of thing somebody tidies away. */
{
  const shell = read('shell.js');
  const body = shell.replace(/\/\*[\s\S]*?\*\//g, '').trim().replace(/^'use strict';/, '').trim();
  const wrapped = /^\(\s*function\s*\(/.test(body) || /^\(\s*\(\s*\)\s*=>/.test(body);
  const closed = /\}\s*\)\s*\(\s*\)\s*;?\s*$/.test(body);
  ok('shell.js keeps its IIFE wrapper', wrapped && closed,
     'Without it, KEY / readStore / writeStore / mode collide with both apps '
     + '— a SyntaxError, not a subtle bug.');

  /* And the names that WOULD collide are still the ones we think. */
  const inner = new Set(topLevel(body, 1).map(([n]) => n));
  const shared = ['KEY', 'readStore', 'writeStore', 'mode'].filter(n => inner.has(n));
  ok('the names the wrapper is protecting are still in there', shared.length >= 3,
     'shell.js no longer declares ' + shared.join('/') + ' — if it has been '
     + 'restructured, this check needs rethinking rather than deleting.');
}

/* ── 3. one id, once ────────────────────────────────────────────
   getElementById returns the FIRST match and says nothing about the
   second. Every screen in this app is addressed by id, and the two apps
   now carry 400-odd of them between them. */
for (const file of APPS.flatMap(MARKUP)) {
  const src = read(file);
  const seen = new Map();
  for (const m of src.matchAll(/\sid="([^"]+)"/g)) {
    const line = src.slice(0, m.index).split('\n').length;
    seen.set(m[1], (seen.get(m[1]) || []).concat(line));
  }
  const dupes = [...seen].filter(([, ls]) => ls.length > 1);
  ok(`${file}: no id used twice`, dupes.length === 0,
     dupes.map(([n, ls]) => `#${n} at lines ${ls.join(' and ')} — `
       + 'getElementById returns the first and ignores the rest').join('\n      '));
}

/* ── 4. every id the code reaches actually exists ───────────────
   A renamed element leaves getElementById returning null, and the throw
   lands wherever the value is finally used rather than where it was
   fetched. */
for (const app of APPS) {
  const present = new Set(MARKUP(app).flatMap(f =>
    [...read(f).matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));

  const wanted = new Set();
  for (const f of app) {
    const src = read(f);
    for (const m of src.matchAll(/getElementById\('([^']+)'\)/g)) wanted.add(m[1]);

    /* schedule/ reaches its markup through a one-character alias, and a
       check that only knows the long spelling passes an app it never
       looked at. The alias is only trusted in a file that actually
       DEFINES it as a getElementById wrapper — read anywhere else, $ is
       as likely to be a querySelector alias, and $('div') would be
       reported as a missing id. */
    if (/\$\s*=\s*function\s*\(\s*\w+\s*\)\s*\{\s*return\s+document\.getElementById/.test(src))
      for (const m of src.matchAll(/(?:^|[^\w$.])\$\('([A-Za-z][\w-]*)'\)/g)) wanted.add(m[1]);
  }

  const missing = [...wanted].filter(id => !present.has(id));
  ok(`${NAMED(app)}: every id the script fetches is in the markup`, missing.length === 0,
     missing.map(id => `#${id}`).join(', '));
}


/* ── 5. names the language took first ────────────────────────────
   Every function already owns `name`, `length`, `caller` and
   `arguments`, and they are non-writable. Hanging state off one of them
   fails SILENTLY outside strict mode: the assignment does nothing, the
   read comes back with the built-in value, and the property looks set
   everywhere you inspect it in a debugger.

   orVoice.name cost an afternoon on exactly this. It stored the voice
   you chose; the write beside it into localStorage succeeded, so the
   choice was durable and simply never applied — read back as the string
   "orVoice", matched nothing, and fell through to the default voice
   every time.

   Namespaced onto a function is the pattern this whole codebase uses
   (orSearch.t, orPaint.match, orLoose.miss), so this is not exotic — it
   is the one square on that board that is mined. */
const RESERVED = ['name', 'length', 'caller', 'arguments'];
for (const app of APPS.concat([['shell.js']])) {
  const file = NAMED(app);
  const bodies = codeOf(app);
  const hits = [];
  for (const { body, at } of bodies) {
    /* An assignment TO the property, not a read of it: `f.name =` but
       not `f.name ===`, and not a declared object literal key. */
    const re = new RegExp(
      '(^|[^\\w$.])([A-Za-z_$][\\w$]*)\\.(' + RESERVED.join('|') + ')\\s*=(?!=)', 'g');
    let m;
    while ((m = re.exec(body))) {
      const owner = m[2];
      /* Only when the owner is a function declared at the top level of
         this file — an element's .name or a plain object's is fine. */
      if (!new RegExp('(?:^|\\n)(?:async\\s+)?function\\s+' + owner + '\\s*\\(').test(body)
        && !new RegExp('(?:^|\\n)(?:const|let|var)\\s+' + owner + '\\s*=\\s*(?:async\\s*)?(?:function|\\()').test(body))
        continue;
      hits.push(`${owner}.${m[3]} at line ${at + body.slice(0, m.index).split('\n').length - 1}`);
    }
  }
  ok(`${file}: nothing hangs state off a function's own name or length`,
     hits.length === 0,
     hits.join('\n      ') + '\n      these assignments do nothing and throw nothing');
}

/* ── one selector, one rule ──
   THREE TIMES NOW a rule later in the same file has silently been the
   live one. `.prime` carried a microphone's 13px radius left over from
   the bar it replaced, so the add control drew as a rounded square
   after being written as a circle. `.ghost svg circle` filled the view
   icon's ring into a blob. And `.bar` kept a whole second copy of
   itself at the foot of schedule/app.css, imposing the previous bar's
   padding over the padding the live rule's own comment explained — the
   worst of the three, because the numbers it forced were themselves
   measured, just for a different bar, so nothing on screen looked
   wrong. It came with 554 lines of the file duplicated verbatim around
   it.

   THIS IS DECIDABLE and the .live / .grid case above is not, which is
   why one gets a check and the other does not. That one asks whether
   two different elements were meant to share a class name, which no
   parser can answer. This asks whether ONE selector, spelled
   identically, is written twice in one file — and the answer is in the
   text.

   A later rule overriding an earlier one is legal CSS and sometimes
   meant, so what is already in the tree is named here one by one
   rather than the check being loosened to wave it through. Eleven of
   these were standing the day it was written, in four screens this
   pass was not asked to touch. Baselining them is a debt written down,
   NOT an approval: each is a place where editing the first rule does
   nothing, and each wants a look from whoever is next in that file.

   The baseline is checked in both directions. A named pair that is no
   longer there fails too — otherwise the list rots into an inventory
   of things that do not exist, quietly waving through the new
   duplicate that took its place. */
{
  const KNOWN = {
    /* `.dot` takes --accent, then a themed swatch rule supersedes it
       with `var(--sw, var(--accent))`. The fallback IS the earlier
       value, so this one is deliberate and cannot change what an
       unthemed dot draws. The other two are not triaged. */
    'shell.css': [
      '.dot { background }',
      '.fab { position }',
      '.pal-back { min-height }', '.pal-back { color }',
      '.pal-back { font-size }', '.pal-back { font-weight }',
    ],
    'trading/index.html': ['.cp-ny { color }'],
    /* Same shape as .dot: the later value falls back to the earlier. */
    'jade/index.html': ['.jt-tk { color }'],
    /* The first two are the SAME value written twice, which is the
       harmless end of this; .or-idx is a genuine override. */
    'orrery/index.html': [
      '#orNote { position }', '#orCatPane { position }',
      '.or-idx { gap }', '.or-idx { font-size }',
    ],
  };

  /* @media and @supports bodies come out first: a rule inside one is
     an override BY CONSTRUCTION, and flagging it would flag every
     responsive stylesheet ever written. */
  const flatten = (css) => {
    let s = css.replace(/\/\*[\s\S]*?\*\//g, ' '), prev;
    do {
      prev = s;
      s = s.replace(/@[a-z-]+[^{]*\{(?:[^{}]|\{[^{}]*\})*\}/gi, ' ');
    } while (s !== prev);
    return s;
  };

  const styleOf = (f) => f.endsWith('.css') ? read(f)
    : [...read(f).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

  for (const f of ['shell.css', 'schedule/app.css', 'trading/index.html',
                   'days/index.html', 'jade/index.html', 'orrery/index.html',
                   'cadence/index.html', 'cadence/about/index.html']) {
    const s = flatten(styleOf(f));
    const by = new Map();
    for (const m of s.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const line = s.slice(0, m.index).split('\n').length;
      const props = new Map();
      for (const d of m[2].split(';')) {
        const c = d.indexOf(':');
        if (c > 0) props.set(d.slice(0, c).trim(), d.slice(c + 1).trim());
      }
      /* Split on commas at DEPTH ZERO only. A plain `.split(',')` cuts
         `:not(a, b)` in half and reports the fragment `:focus-visible)
         .or-halo` as a selector — which is how this check first read
         the orrery, and a check that misquotes the file is worse than
         no check because its output cannot be acted on. */
      const parts = [];
      let depth = 0, buf = '';
      for (const ch of m[1]) {
        if (ch === '(') depth++;
        else if (ch === ')') depth--;
        if (ch === ',' && depth === 0) { parts.push(buf); buf = ''; }
        else buf += ch;
      }
      parts.push(buf);
      for (const one of parts.map(x => x.trim().replace(/\s+/g, ' ')).filter(Boolean)) {
        if (one.startsWith('@') || /^\d/.test(one)) continue;
        if (!by.has(one)) by.set(one, []);
        by.get(one).push({ line, props });
      }
    }
    const seen = new Set(), fresh = [];
    for (const [sel, list] of by) {
      if (list.length < 2) continue;
      for (let a = 0; a < list.length; a++) {
        for (let b = a + 1; b < list.length; b++) {
          for (const [p, v] of list[a].props) {
            if (!list[b].props.has(p)) continue;
            const id = `${sel} { ${p} }`;
            seen.add(id);
            if ((KNOWN[f] || []).includes(id)) continue;
            fresh.push(`${id} line ${list[a].line} says ${v}, `
              + `line ${list[b].line} says ${list[b].props.get(p)} and wins`);
          }
        }
      }
    }
    ok(`${f}: no NEW selector sets the same property twice`, fresh.length === 0,
       fresh.slice(0, 8).join('\n      '));
    const gone = (KNOWN[f] || []).filter(id => !seen.has(id));
    ok(`${f}: the baseline still describes the file`, gone.length === 0,
       gone.join(', ') + ' — fixed? then delete the line, do not leave it here');
  }
}

/* ── every var() points at a token that exists ──
   Three declarations in trading/index.html asked for `var(--bg)`, which
   no stylesheet defines. An invalid custom property does not fall back
   to the previous declaration — it makes the whole declaration invalid
   at COMPUTED-VALUE time — so each one silently inherited something
   plausible instead: a tick at 1.59:1, a chip's month at 1.74:1, and a
   halo that was never drawn. A colour that is wrong rather than absent
   is the hardest kind to see, so it gets a static check rather than an
   eye. */
{
  /* days/index.html joined this list the day it shipped with an
     undefined --ink-on that this check would have caught in 0.1s and
     a browser test caught four minutes later. A third app is a third
     place for a token to go missing. */
  /* jade/index.html defines every token it uses in its own :root — it
     loads no shell.css — so it is checked against itself and the union
     is harmless. A fourth app is a fourth place for a token to go
     missing. */
  /* schedule/app.css is the same case as jade — it defines every token
     it uses in its own :root and loads no shell.css — so it is checked
     against itself and the union is harmless. A fifth app is a fifth
     place for a token to go missing. */
  /* alignment/ is the same case again — its own :root, no shell.css. */
  const SRC = ['shell.css', 'trading/index.html', 'days/index.html',
               'jade/index.html', 'orrery/index.html', 'schedule/app.css',
               'alignment/index.html', 'cadence/index.html', 'cadence/about/index.html'];
  const text = SRC.map(f => read(f)).join('\n');
  /* Defined anywhere: a stylesheet, an inline style attribute, or a
     template literal that sets one. All three are legitimate. */
  const defined = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
  /* var(--x, fallback) is fine by construction — the fallback is what
     the declaration uses when --x is missing. */
  const used = new Map();
  for (const f of SRC) {
    /* Comments out first. This file's own note ABOUT the bug mentions
       the dead token, and a check that fails on the explanation of a
       fix is a check nobody will keep. */
    const body = read(f).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
    for (const m of body.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
      if (!defined.has(m[1])) used.set(m[1], (used.get(m[1]) || new Set()).add(f));
    }
  }
  const bad = [...used.entries()].map(([k, v]) => `${k} (${[...v].join(', ')})`);
  ok('every var() points at a token something defines', bad.length === 0, bad.join('; '));
}

/* ── A CSS COMMENT CANNOT QUOTE A CLOSE-COMMENT MARKER, AND A `/*`
      INSIDE ONE DOES NOT OPEN A SECOND ──
   Comments do not nest. A comment that loses its terminator runs on
   until the NEXT one closes, so everything between them — including
   whole rules — is silently thrown away, and the file still parses.

   This has now bitten four times in schedule/app.css, every one of
   them in a comment written to explain the rule underneath it: the
   `.ic` rule vanished and an unsized <svg> filled its parent at
   300x150; `.wk-turn[hidden]` was scoped to a face that is never in
   that state; `.wk-sh b.m/.a/.e` went, so every session tag drew with
   no --tg at all; and the note about there being no flip swallowed
   the one under it.

   It is decidable from the text, which is the whole argument for it
   being here rather than in a browser: an unterminated comment and a
   nested opener are both visible without running anything, and the
   browser test that would catch the consequence is four minutes and a
   screenshot away. */
{
  const CSSFILES = ['shell.css', 'schedule/app.css'];
  const HTMLFILES = ['trading/index.html', 'days/index.html',
                     'jade/index.html', 'orrery/index.html', 'cadence/index.html', 'cadence/about/index.html'];
  const faults = [];
  const scan = (f, s, base) => {
    let i = 0, ln = base, open = 0, inC = false;
    while (i < s.length - 1) {
      if (s[i] === '\n') ln++;
      if (!inC && s[i] === '/' && s[i + 1] === '*') { inC = true; open = ln; i += 2; continue; }
      if (inC && s[i] === '*' && s[i + 1] === '/') { inC = false; i += 2; continue; }
      /* The tell. Reached only inside a comment, so it is either a
         comment quoting the opener — which is harmless to read and
         fatal to write — or the comment above it never closed. */
      if (inC && s[i] === '/' && s[i + 1] === '*') {
        faults.push(`${f}:${ln} a /* inside the comment opened at line ${open}`);
        i += 2; continue;
      }
      i++;
    }
    if (inC) faults.push(`${f}:${open} a comment that is never closed`);
  };
  for (const f of CSSFILES) scan(f, read(f), 1);
  for (const f of HTMLFILES) {
    const t = read(f);
    for (const m of t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
      scan(f, m[1], t.slice(0, m.index).split('\n').length);
    }
  }
  ok('no CSS comment swallows the one after it', faults.length === 0,
    faults.join('; '));
}

/* ── A @keyframes NAME IS WRITTEN ONCE PER FILE ──────────────────────

   Two sets of keyframes with one name do not throw: the later one
   replaces the earlier, and every animation naming it quietly runs the
   wrong motion. lift/ had `lf-rise` twice, the week list's eight-pixel
   fade-in and the medal confetti's ninety-two-viewport-height flight,
   so opening the week on the calendar threw its seven rows off the top
   of the screen and faded them out. It reported as "glitchy". The text
   says so without a browser. */
{
  const faults = [];
  for (const f of ['lift/index.html', 'trading/index.html', 'days/index.html', 'cadence/index.html', 'orrery/index.html', 'doors/index.html']) {
    let t; try { t = read(f); } catch (e) { continue; }
    const seen = {};
    for (const m of t.matchAll(/@keyframes\s+([\w-]+)/g)) seen[m[1]] = (seen[m[1]] || 0) + 1;
    Object.keys(seen).filter((k) => seen[k] > 1).forEach((k) => faults.push(`${f}: @keyframes ${k} is written ${seen[k]} times`));
  }
  ok('no @keyframes name is written twice in one file', faults.length === 0, faults.join('; '));
}

/* ── NO IMAGE IN schedule/ IS loading="lazy" ──
   Every image this app builds — a cover, a friend's post, a profile
   wall's tile — is built inside `.sheet`, which rests at
   `transform: translateY(100%)` until it opens. WebKit's lazy-load
   decides an image is or is not "near the viewport" from where it
   sits at the moment it is evaluated, and an off-screen-by-transform
   element can be judged not-near and never fetched — even once the
   sheet has visibly slid up over it. It shipped once as three
   separate mistakes and was reported as "titles not showing" when it
   was covers, not titles, that never arrived.

   Chromium does not reproduce it — probed directly: an image inside a
   translateY(100%) box loaded before the transform ever ran, on this
   browser, regardless of the attribute. So this is a STATIC guard
   against reintroducing the mistake, not proof the fix works; that
   proof can only come from the device that has the bug. */
{
  /* The property assignment only — `.loading = 'lazy'`, always
     single-quoted in this file's own convention — never the loose
     `loading\s*=\s*['"]lazy['"]`, which matches this very comment's
     own prose ("NO loading=\"lazy\"") as readily as it matches code.
     A check that flags its own explanation is worse than none. */
  const lazy = read('schedule/app.js').match(/\.loading\s*=\s*'lazy'/g) || [];
  ok('no image in schedule/app.js is loading="lazy"', lazy.length === 0, lazy);
}

/* ── A BLOCK IS MADE IN ONE PLACE ──
   The shape of a block lives in `scClean`, and for a long time that
   was reached from the two READERS alone — `scLoad` and `scUndo`. So
   every writer was trusted to remember every field, and the two that
   make a block both forgot the same two: no sub-item list, no notes.
   A block added in the current session then threw inside the editor
   on `item.k.slice()` and came back to life on the next reload.

   `scCommit` normalises through `scClean` now, which closes the hole
   at runtime for any writer there will ever be. This is the other
   half and it is the cheap one: a creation site that hand-rolls the
   object is caught in a tenth of a second, at the moment somebody
   writes it, rather than by a browser test four minutes later — which
   is the same argument the missing token in `days/` made.

   `scNewBlock` is the only thing allowed to build one. */
{
  const src = read('schedule/app.js');
  const pushes = src.match(/state\.items\.push\([^)]*/g) || [];
  const hand = pushes.filter((p) => !/state\.items\.push\(scNewBlock\(/.test(p));
  ok('every block is made by scNewBlock, never by hand',
    pushes.length > 0 && hand.length === 0,
    /* A string, because a bare object prints as [object Object] and a
       check that will not say WHICH line is a check you have to go
       and reproduce. */
    'made ' + pushes.length + ', by hand: ' + hand.map((h) => h.slice(0, 64)).join(' | '));
}

/* ── EVERY TRACK IS ONE THICKNESS, AND A SLIDER CANNOT OPT OUT ──
   The app draws bars on five tabs — a number dial, a budget dial, a
   stack of shares, a metric, a habit's progress, a tracker, a water
   gauge — and they were 14, 4, 18, 7, 4, 6 and 15 pixels, which is
   seven answers to one question. They read `--trk`, `--trk-s` and
   `--thumb` now.

   The half that is decidable in the text is the sliders, and it is
   the half that matters: a range input's geometry lives in four
   engine pseudo-elements, so the next dial somebody adds is four
   rules nobody diffs, and a literal in any one of them is a heavy
   track on one screen with nothing anywhere saying so. Measured
   thickness is asserted in `tests/schedule.js`; this is the guard
   against a new one arriving off the scale. */
{
  const css = read('schedule/app.css')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const PSEUDO = /::(?:-webkit-slider-runnable-track|-moz-range-track|-moz-range-progress|-webkit-slider-thumb|-moz-range-thumb)/;
  const bad = [];
  let seen = 0;
  for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const sel = m[1].replace(/\s+/g, ' ').trim();
    if (!PSEUDO.test(sel)) continue;
    seen++;
    /* Only the two properties that ARE the geometry. A border, a
       radius and a colour are each that mark's own business. */
    for (const d of m[2].matchAll(/(?<![-\w])(height|width):\s*([^;]+)/g)) {
      if (!/var\(--(?:trk|trk-s|thumb)\)/.test(d[2])) {
        bad.push(sel.slice(0, 40) + ' ' + d[1] + ': ' + d[2].trim());
      }
    }
  }
  ok('every slider track and thumb is sized from the track scale',
    seen >= 8 && bad.length === 0, 'rules ' + seen + ', off the scale: ' + bad.join(' | '));
}

/* ── AND SO IS EVERY OTHER THIN HORIZONTAL MARK ──
   The check above covers a range input's five engine pseudo-elements,
   which is where a literal hides best — and it missed six marks that
   were never a slider at all: a habit's progress on a tally tile, a
   running row's countdown, the rule at the foot of a calendar cell, a
   workout swatch, a sheet's grab handle and the budget strip's own
   stack. Every one of them a bar, none of them on the scale, and two
   passes walked straight past all six because A HEIGHT IS NOT A SIZE
   AND NOTHING WAS LOOKING.

   Scoped by what the thing IS rather than by a list that rots: a
   painted box between one and eight pixels tall whose width is not its
   own height. A dot is square and falls out; a hairline is 1px and
   falls out; the water gauge is a WIDTH, because it is read as a volume
   down its length, and falls out with them. */
{
  const css = read('schedule/app.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const bad = []; let seen = 0;
  for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const sel = m[1].replace(/\s+/g, ' ').trim(), body = m[2];
    const h = body.match(/(?<![-\w])height:\s*([^;]+)/);
    if (!h || !/(?<![-\w])background(-color)?\s*:/.test(body)) continue;
    const v = h[1].trim();
    const px = /^([0-9.]+)px$/.exec(v);
    const w = body.match(/(?<![-\w])width:\s*([0-9.]+)px/);
    if (px && w && w[1] === px[1]) continue;        /* a dot is square */
    if (px && (+px[1] <= 1 || +px[1] > 8)) continue; /* a hairline, or not a mark */
    if (!px && !/var\(--(?:trk|trk-s|thumb)\)/.test(v)) continue;
    seen++;
    if (px) bad.push(sel.slice(0, 40) + ' height: ' + v);
  }
  ok('every thin horizontal mark is sized from the track scale',
    seen >= 6 && bad.length === 0,
    'marks ' + seen + ', off the scale: ' + bad.join(' | '));
}

/* ── a name the code CALLS that nothing declares ─────────────────
   A missing function is a runtime ReferenceError: `node --check` is
   perfectly happy with it, nothing throws until the line runs, and
   the symptom lands wherever that happens to be.

   IT HAS COST THIS REPO TWICE, both times after a deletion. `gl`
   outlived a rename and surfaced as the week staying on screen under
   the Notes tab. And the friends half taking `photoOn` and
   `scPhotoClose` with it left the Escape handler calling them — which
   meant Escape stopped closing the tally's history panel, and the
   suite reported it as a dblclick timing out a hundred seconds and
   forty assertions later. The duplicate-name check above is the same
   question from the other side, and it would have caught neither.

   SCOPED TO THE `sc` PREFIX, deliberately. A real undefined-variable
   analysis needs scope tracking and every browser global; this asks
   one narrow question with an exact answer — every `scFoo(` this app
   calls is one of its own functions, by the convention the whole file
   already follows, so a call to one nothing declares is a bug with no
   second reading. It would have caught `scPhotoClose` on the same
   line `photoOn` sits on, which is all it has to do. */
for (const app of APPS) {
  const declared = new Set();
  const runs = codeOf(app);
  for (const run of runs) for (const [n] of topLevel(run.body, run.at)) declared.add(n);
  /* Namespaced state — scSearch.t, orPaint.match — is a property, not
     a name, so the object is what has to exist and does. */
  const called = new Map();
  for (const run of runs) {
    const code = run.body.replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '')
      .replace(/'(?:[^'\\\n]|\\.)*'/g, "''")
      .replace(/"(?:[^"\\\n]|\\.)*"/g, '""');
    code.split('\n').forEach((ln, i) => {
      for (const m of ln.matchAll(/(?<![.\w$])(sc[A-Z][\w$]*)\s*\(/g)) {
        if (!called.has(m[1])) called.set(m[1], run.file + ':' + (run.at + i));
      }
    });
  }
  const loose = [...called].filter(([n]) => !declared.has(n));
  ok(`${NAMED(app)}: every sc* it calls is one it declares`, loose.length === 0,
     loose.map(([n, w]) => `${n}() at ${w} is called and never declared`).join('\n      '));
}

/* the badge system: every row of BD_SPLIT names a composition and a palette that exist, and every composition in the registry is reachable */
{
  const html = fs.readFileSync(path.join(ROOT, 'lift/index.html'), 'utf8');
  const keys = (name) => { const m = html.match(new RegExp('var ' + name + ' = \\{([\\s\\S]*?)\\n\\};')); return m ? [...m[1].matchAll(/^\s{2}(\w+):/gm)].map((x) => x[1]) : []; };
  const cm = html.match(/var BD_COMP = \{([\s\S]*?)\n\};/), comps = cm ? [...cm[1].matchAll(/(\w+): (?:bdMedal\w+|function)/g)].map((x) => x[1]) : [], pals = keys('BD_PAL'), rows = html.match(/var BD_SPLIT = \{([\s\S]*?)\n\};/);
  const bad = [];
  if (rows) for (const r of rows[1].matchAll(/(\w+): \{ comp: '(\w+)', pal: '(\w+)'/g)) { if (!comps.includes(r[2])) bad.push(r[1] + ' uses composition ' + r[2]); if (!pals.includes(r[3])) bad.push(r[1] + ' uses palette ' + r[3]); }
  ok('lift: every badge-table row names a composition and a palette that exist', comps.length >= 1 && pals.length >= 5 && bad.length === 0, bad.join('\n      ') || 'comps ' + comps.length + ', palettes ' + pals.length);
}

/* ── FUEL2's privacy manifests ───────────────────────────────────
   Apple refuses an upload whose binaries call a required-reason API —
   UserDefaults is one — with no PrivacyInfo.xcprivacy saying why, and
   Capacitor's template ships none. Both the app and the widget extension
   call it, so each carries its own, and nothing here can run xcodebuild
   to see them land: what can be held is that they parse, that every
   required-reason API the Swift in each target calls is declared with a
   reason Apple accepts for it, that add-widgets.rb puts each in its
   target's resources, and that the app's collected data types are the
   App Privacy label the listing says to fill in, linked as it says. */
{
  /* a plist is four shapes here; comments are where the reasons are written down */
  const plist = (xml) => {
    const t = xml.replace(/<!--[\s\S]*?-->/g, '').replace(/<\?xml[^>]*\?>|<!DOCTYPE[^>]*>/g, '');
    const toks = [...t.matchAll(/<(\/?)(dict|array|key|string|true|false|plist)(\s*\/)?>([^<]*)/g)];
    let i = 0;
    const val = () => {
      const [, close, tag, self, txt] = toks[i++];
      if (close) throw new Error('unexpected </' + tag + '>');
      if (tag === 'true' || tag === 'false') { if (!self) i++; return tag === 'true'; }
      if (tag === 'string') { i++; return txt; }
      if (tag === 'array') { const a = []; if (self) return a; while (!toks[i][1]) a.push(val()); i++; return a; }
      if (tag === 'dict') { const o = {}; if (self) return o; while (!toks[i][1]) { if (toks[i][2] !== 'key') throw new Error('dict wants a key'); const k = toks[i][4]; i += 2; o[k] = val(); } i++; return o; }
      if (tag === 'plist') { const v = val(); i++; return v; }
      throw new Error(tag);
    };
    return val();
  };
  /* the required-reason APIs, by what calls one looks like in Swift, and the reasons Apple lists for each */
  const RR = {
    NSPrivacyAccessedAPICategoryUserDefaults: [/\bUserDefaults\b|\bNSUserDefaults\b/, ['CA92.1', '1C8F.1', 'C56D.1', 'AC6B.1']],
    NSPrivacyAccessedAPICategoryFileTimestamp: [/\.(creationDate|modificationDate)\b|\bcontentModificationDateKey\b|\bcreationDateKey\b|\bgetattrlist\b|\bfstat\b|\blstat\b/, ['DDA9.1', 'C617.1', '3B52.1', '0A2A.1']],
    NSPrivacyAccessedAPICategorySystemBootTime: [/\bsystemUptime\b|\bmach_absolute_time\b/, ['35F9.1', '8FFB.1', '3D61.1']],
    NSPrivacyAccessedAPICategoryDiskSpace: [/\bvolumeAvailableCapacity\w*\b|\bsystemFreeSize\b|\bsystemSize\b|\bstatfs\b/, ['85F4.1', 'E174.1', '7D9E.1', 'B728.1']],
    NSPrivacyAccessedAPICategoryActiveKeyboards: [/\bactiveInputModes\b/, ['3EC4.1', '54BD.1']],
  };
  const swiftIn = (dir) => fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir), { recursive: true }).filter((f) => /\.(swift|m)$/.test(f)).map((f) => read(path.join(dir, f))) : [];
  const targets = [
    ['the app', 'fuel2-ios/native/App/PrivacyInfo.xcprivacy', swiftIn('fuel2-ios/capacitor-fuel-widgets/ios')],
    ['the widgets', 'fuel2-ios/native/FuelWidgets/PrivacyInfo.xcprivacy', swiftIn('fuel2-ios/native/FuelWidgets')],
  ];
  const got = {};
  for (const [who, file, srcs] of targets) {
    let m = null, err = '';
    try { m = plist(read(file)); } catch (e) { err = String(e.message || e); }
    got[who] = m;
    ok(`fuel2 ${who}: its privacy manifest parses and says it does not track`, !!m && m.NSPrivacyTracking === false && Array.isArray(m.NSPrivacyTrackingDomains) && m.NSPrivacyTrackingDomains.length === 0 && Array.isArray(m.NSPrivacyCollectedDataTypes), err || JSON.stringify(m && { t: m.NSPrivacyTracking, d: m.NSPrivacyTrackingDomains }));
    const decl = {};
    ((m && m.NSPrivacyAccessedAPITypes) || []).forEach((x) => { decl[x.NSPrivacyAccessedAPIType] = x.NSPrivacyAccessedAPITypeReasons || []; });
    const bad = [];
    for (const [cat, [re, reasons]] of Object.entries(RR)) {
      const uses = srcs.some((s) => re.test(s.replace(/\/\/.*$/gm, '')));
      if (uses && !(decl[cat] && decl[cat].length)) bad.push(cat + ' is called and not declared');
      if (decl[cat]) decl[cat].forEach((r) => { if (!reasons.includes(r)) bad.push(cat + ' gives ' + r + ', not a reason Apple lists for it'); });
    }
    Object.keys(decl).forEach((c) => { if (!RR[c]) bad.push(c + ' is not a category this check knows'); });
    ok(`fuel2 ${who}: every required-reason API its Swift calls is declared, with a reason Apple lists`, srcs.length > 0 && bad.length === 0, bad.join('; ') || 'no Swift found');
  }
  /* the App Group is the one place either reads defaults from, and the app also keeps its own */
  const ud = (w) => ((got[w] && got[w].NSPrivacyAccessedAPITypes) || []).filter((x) => x.NSPrivacyAccessedAPIType === 'NSPrivacyAccessedAPICategoryUserDefaults').map((x) => x.NSPrivacyAccessedAPITypeReasons.join()).join();
  ok('fuel2: the widgets read the App Group (1C8F.1), and the app keeps its own defaults (CA92.1) and writes the group (1C8F.1)', ud('the widgets') === '1C8F.1' && ud('the app') === 'CA92.1,1C8F.1', { widgets: ud('the widgets'), app: ud('the app') });
  /* what the label says is collected, the manifest says too, linked the same way */
  const LBL = { 'Search History': 'SearchHistory', 'Health & Fitness': 'Fitness', 'Name': 'Name', 'Other User Content': 'OtherUserContent', 'Contacts': 'Contacts', 'User ID': 'UserID' };
  const listing = read('fuel2-ios/APP-STORE-LISTING.md'), label = {};
  for (const mm of listing.matchAll(/^- ([A-Za-z &]+): Data (Not Linked|Linked) to You/gm)) label[LBL[mm[1]] || '?' + mm[1]] = mm[2] === 'Linked';
  const mani = {};
  ((got['the app'] && got['the app'].NSPrivacyCollectedDataTypes) || []).forEach((x) => { mani[String(x.NSPrivacyCollectedDataType).replace('NSPrivacyCollectedDataType', '')] = x.NSPrivacyCollectedDataTypeLinked; if (x.NSPrivacyCollectedDataTypeTracking !== false) mani['tracking:' + x.NSPrivacyCollectedDataType] = 1; });
  ok('fuel2: the app\'s manifest collects what the App Privacy label lists, linked as it lists, tracking nothing', Object.keys(label).length >= 2 && JSON.stringify(Object.keys(label).sort().map((k) => [k, label[k]])) === JSON.stringify(Object.keys(mani).sort().map((k) => [k, mani[k]])), { label, mani });
  /* while Friends is hidden there is nothing with a name on it, and once it is shown what it sends has to be there: the two go together */
  const frHid = /var FR_HIDE = localStorage\.getItem\('fuel2\.frshow\.v1'\) !== '1'/.test(read('fuel2/index.html'));
  ok('fuel2: the label and Friends agree: nothing linked to anybody while it is hidden, its name, code and days declared once it is shown', frHid ? Object.values(label).every((x) => x === false) : ['Fitness', 'Name', 'Contacts', 'UserID', 'OtherUserContent'].every((k) => label[k] === true), { frHid, label });
  ok('fuel2: the keywords and the subtitle fit what Apple allows', (listing.match(/^\*\*Keywords \(100 characters\):\*\* (.+)$/m) || [, 'x'.repeat(101)])[1].length <= 100 && (listing.match(/^\*\*Subtitle:\*\* (.+)$/m) || [, 'x'.repeat(31)])[1].length <= 30);
  /* each keyword over two letters and none of them the app's own name, its promise under 170 and its description under 4,000 */
  const kw = ((listing.match(/^\*\*Keywords \(100 characters\):\*\* (.+)$/m) || [, ''])[1]).split(','), part = (h) => (listing.match(new RegExp('\\*\\*' + h + ' \\([\\d,]+ characters\\):\\*\\*\\n([\\s\\S]*?)\\n\\n\\*\\*')) || [, 'x'.repeat(5000)])[1];
  ok('fuel2: every keyword is one Apple takes, and the promotional text and the description fit', kw.length > 5 && new Set(kw).size === kw.length && kw.every((x) => x.length > 2 && !/solva|food/i.test(x)) && part('Promotional text').length <= 170 && part('Description').length > 400 && part('Description').length <= 4000, { kw, promo: part('Promotional text').length, desc: part('Description').length });
  /* nothing runs xcodebuild here, so the wiring is read: each copied, each a resource of its target */
  const rb = read('fuel2-ios/native/add-widgets.rb').replace(/^\s*#.*$/gm, '');
  ok('fuel2: add-widgets.rb puts each manifest in its own target\'s resources', /FileUtils\.cp\(File\.join\(root, 'native', 'App', 'PrivacyInfo\.xcprivacy'\)/.test(rb) && /ext\.resources_build_phase\.add_file_reference\(pv/.test(rb) && /app\.resources_build_phase\.add_file_reference\(pa/.test(rb) && /pv = grp\.new_reference\('PrivacyInfo\.xcprivacy'\)/.test(rb));
  const wf = read('.github/workflows/fuel2-testflight.yml');
  ok('fuel2: the build opens the archive and fails without a manifest in the app or the widgets', /PrivacyInfo\.xcprivacy" "\$APP"\/PlugIns\/\*\.appex\/PrivacyInfo\.xcprivacy/.test(wf) && /::error::No privacy manifest/.test(wf));
  ok('fuel2: a build without the App Group warns loudly that its widgets are empty, and does not fail', /if: \$\{\{ !inputs\.capabilities \}\}\n\s+run: \|\n\s+echo "::warning/.test(wf));
  /* the listing quotes the camera string the build writes, word for word */
  const cw = (wf.match(/NSCameraUsageDescription -string "([^"]+)"/) || [])[1], cl = (listing.match(/\*\*Camera:\*\*[^\n]*\n"([^"]+)"/) || [])[1];
  ok('fuel2: the listing\'s camera string is the one the build writes', !!cw && cw === cl, { build: cw, listing: cl });
  /* THE MICROPHONE NEEDS TWO STRINGS OR iOS ENDS THE APP WHERE IT ASKS: one
     for the microphone and one for reading speech. Both written by the build,
     both quoted by the listing, and the plugin that listens is held to the phone */
  const mw = (wf.match(/NSMicrophoneUsageDescription -string "([^"]+)"/) || [])[1], ml = (listing.match(/\*\*Microphone:\*\*[^\n]*\n"([^"]+)"/) || [])[1];
  const sw = (wf.match(/NSSpeechRecognitionUsageDescription -string "([^"]+)"/) || [])[1], sl = (listing.match(/\*\*Speech:\*\*[^\n]*\n"([^"]+)"/) || [])[1];
  ok('fuel2: the build writes why it wants the microphone and speech, and the listing quotes both', !!mw && mw === ml && !!sw && sw === sl, { mw, ml, sw, sl });
  const plug = read('fuel2-ios/capacitor-fuel-widgets/ios/Sources/FuelWidgetsPlugin/FuelWidgetsPlugin.swift').replace(/^\s*\/\/.*$/gm, '');
  ok('fuel2: the plugin that listens reads speech on the phone or not at all, and both its methods are registered',
    /request\.requiresOnDeviceRecognition = true/.test(plug) && /r\.supportsOnDeviceRecognition/.test(plug) && /CAPPluginMethod\(name: "hear"/.test(plug) && /CAPPluginMethod\(name: "hearStop"/.test(plug) && /@objc func hear\(/.test(plug) && /@objc func hearStop\(/.test(plug) && /^import Speech$/m.test(plug));
  /* THE ICONS THE PAGE CAN ASK FOR ARE IN THE BUILD: a name the phone does not
     have fails silently there, so the page's list is read and held against
     the pictures, the plugin's own list, the script that names them to Xcode
     and the step of the build that opens the archive to look */
  {
    const ico = (read('fuel2/index.html').match(/var FU_ICO = (\[\[[^;]*\]\]);/) || [])[1], list = ico ? JSON.parse(ico.replace(/'/g, '"')) : [];
    const asked = list.map((q) => q[2]).filter(Boolean), wfl = read('.github/workflows/fuel2-testflight.yml'), arb = read('fuel2-ios/native/add-widgets.rb').replace(/^\s*#.*$/gm, '');
    const png = (f) => { const p = path.join(ROOT, f); if (!fs.existsSync(p)) return [0, 0, -1]; const b = fs.readFileSync(p); return [b.readUInt32BE(16), b.readUInt32BE(20), b[25]]; };
    const small = list.map((q) => png('fuel2/icons/' + q[0] + '.png')), big = asked.map((n) => png('fuel2-ios/assets/icons/' + n + '.png'));
    ok('fuel2: every icon the page can ask for is in the iPhone build (1024 square, no transparency), known to the plugin, named to Xcode and looked for in the archive',
      list.length === 8 && asked.length === 7 && list[3][0] === 'ember' && list[3][2] === '' && list[0][2] === 'AppIcon-Gold' && list[1][2] === 'AppIcon-Violet' && small.every((q) => q[0] === 180 && q[1] === 180) && big.every((q) => q[0] === 1024 && q[1] === 1024 && q[2] === 2)
      && asked.every((n) => plug.indexOf('"' + n + '"') > 0) && /CAPPluginMethod\(name: "setIcon"/.test(plug) && /@objc func setIcon\(/.test(plug) && /setAlternateIconName\(name\)/.test(plug)
      && /ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES/.test(arb) && /'assets', 'icons', 'AppIcon-\*\.png'/.test(arb)
      && asked.every((n) => new RegExp('for N in [^;]*\\b' + n.slice(8) + '\\b').test(wfl)) && /CFBundleIcons:CFBundleAlternateIcons:AppIcon-\$N/.test(wfl) && /FUEL2\.xcarchive\/Products\/Applications\/App\.app\/Info\.plist/.test(wfl),
      { list, small, big });
  }
  /* the Solvas look's face is in the app's own folder, so the iPhone build carries it, and its licence travels with it */
  ok('fuel2: the Solvas look ships its face with its licence, in the folder the build copies', fs.existsSync(path.join(ROOT, 'fuel2/lexend.woff2')) && fs.readFileSync(path.join(ROOT, 'fuel2/lexend.woff2')).equals(fs.readFileSync(path.join(ROOT, 'lift/lexend.woff2'))) && /SIL OPEN FONT LICENSE/i.test(read('fuel2/lexend-OFL.txt')) && /url\(lexend\.woff2\)/.test(read('fuel2/index.html')) && /cp -R \.\.\/fuel2\/\. www\/fuel2\//.test(read('fuel2-ios/build-www.sh')));
  /* the two apps draw one picture: Fuel's terraces and frond are Lift's own, character for character */
  {
    const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); return i < 0 || j < 0 ? '' : s.slice(i, j).trim(); };
    const lf = read('lift/index.html'), fu = read('fuel2/index.html');
    const t1 = cut(lf, 'function terraces(w,h,o={})', '/* a palm frond'), f1 = cut(lf, 'function frond(L,n,on,c,off,sw=1)', 'var NIGHT'), n1 = cut(lf, 'var NIGHT = {', 'var night = ');
    ok('fuel2: the Solvas art is Lift\'s own terraces, frond and night map, not a copy that has drifted', t1.length > 400 && f1.length > 300 && n1.length > 400 && fu.indexOf(t1) > 0 && fu.indexOf(f1) > 0 && fu.indexOf(n1) > 0, [t1.length, f1.length, n1.length, fu.indexOf(t1), fu.indexOf(f1), fu.indexOf(n1)]);
  }
  /* the colours are OPTIONAL fields, so a snapshot written before them still decodes and draws as it did */
  {
    const sn = read('fuel2-ios/native/FuelWidgets/Snapshot.swift'), fw = read('fuel2-ios/native/FuelWidgets/FuelWidgets.swift');
    ok('fuel2: the widgets take their colours from the snapshot, as optional fields, and fall back to the cream', /var tint: String\?/.test(sn) && /var skin: Skin\?/.test(sn) && ['b', 'g', 'l', 'w', 'mode'].every((k) => new RegExp('var ' + k + ': String\\?').test(sn)) && /var sv: Bool\?/.test(sn) && /var ink: Color \{ Color\(hex: tint\) \}/.test(sn) && (fw.match(/d\?\.ink \?\? \.fuelLog/g) || []).length === 3 && /if \(lk\.tint\) o\.tint = lk\.tint;/.test(read('fuel2/index.html')) && /if \(lk\.skin\) o\.skin = lk\.skin;/.test(read('fuel2/index.html')));
  }
  /* SOLVAS HAS WIDGETS OF ITS OWN, and both apps and the Watch draw them from one folder. The drawings are the app's
     said again in Swift, so what can be held equal is: the night colours, the greens, and each icon's palette, which is
     written once for Solva (Looks.swift) and once for Solva Food (FU_WL) */
  {
    const lf = read('lift/index.html'), fu = read('fuel2/index.html'), art = read('ios-wrapper/native/Solvas/SolvasArt.swift'), lk = read('ios-wrapper/native/Solvas/Looks.swift');
    const nt = Object.fromEntries([...(lf.match(/var NIGHT = \{([^}]*)\}/) || [])[1].matchAll(/'?([0-9a-f]{6})'?:'([0-9a-f]{6})'/g)].map((q) => [q[1], q[2]]));
    const sn = [...(art.match(/static let night: [^=]*= \[([\s\S]*?)\n    \]/) || [])[1].matchAll(/0x([0-9a-f]{6}): 0x([0-9a-f]{6})/g)].map((q) => [q[1], q[2]]);
    const gr = [...(art.match(/static let greens: [^=]*= \[([^\]]*)\]/) || [])[1].matchAll(/0x([0-9a-f]{6})/g)].map((q) => q[1]).join(), gj = [...(lf.match(/const g=\[([^\]]*)\]/) || [])[1].matchAll(/#([0-9a-f]{6})/g)].map((q) => q[1]).join();
    ok('the Solvas widgets are drawn in the app\'s own greens and its own night', sn.length === 12 && sn.every((q) => nt[q[0]] === q[1]) && gr === gj && gr.split(',').length === 9, sn.filter((q) => nt[q[0]] !== q[1]));
    const LK = Object.fromEntries([...lk.matchAll(/"(\w+)": Look\(base: rgb\(0x(\w{6})\), glow: rgb\(0x(\w{6})\), label: rgb\(0x(\w{6})\), white: rgb\(0x\w{6}\), ring: rgb\(0x(\w{6})\)\)/g)].map((q) => [q[1], q.slice(2, 6).map((x) => '#' + x.toLowerCase())]));
    const WL = eval('(' + ((fu.match(/var FU_WL = (\{[^}]*\});/) || [])[1] || '{}') + ')'), SK = [...(lf.match(/var LF_SKN = \{([\s\S]*?)\n\};/) || [])[1].matchAll(/^\s+(\w+): \{[^}]*\bd: '(#[0-9a-f]{6})'/gm)].map((q) => [q[1], q[2]]);
    /* chocolate is Solva's alone: Solva Food has no icon in it */
    ok('one icon is one colour on both apps\' widgets and on the Watch: the two palettes are equal, and the ring is the app\'s own', SK.length === 8 && SK.every((q) => LK[q[0]] && LK[q[0]][3] === q[1] && (q[0] === 'chocolate' ? !WL[q[0]] : WL[q[0]] && LK[q[0]].join() === WL[q[0]].join())) && !!LK.solvas, [LK, WL, SK]);
    const rbs = ['ios-wrapper/native/add-widgets.rb', 'fuel2-ios/native/add-widgets.rb'].map((f) => read(f).replace(/^\s*#.*$/gm, '')), faces = ['Light', 'Regular', 'Medium'];
    ok('both builds copy the one Solvas folder in, with its face and the face\'s licence, and the Watch gets it too', rbs.every((t) => /'native', 'Solvas'\)/.test(t) && /sfiles\.each \{ \|f\| FileUtils\.cp\(f, dest\) \}/.test(t) && /ext\.resources_build_phase\.add_file_reference\(grp\.new_reference\(File\.basename\(f\)\), true\)/.test(t)) && /FileUtils\.cp\(f, wdest\)/.test(rbs[0]) && /watch\.resources_build_phase\.add_file_reference\(wgrp/.test(rbs[0]) && /SIL OPEN FONT LICENSE/i.test(read('ios-wrapper/native/Solvas/Lexend-OFL.txt')));
    const views = read('ios-wrapper/native/Solvas/SolvasViews.swift');
    ok('every face the widgets ask for is a font in the folder and named to iOS by both widget extensions', faces.every((n) => { const b = fs.readFileSync(path.join(ROOT, 'ios-wrapper/native/Solvas/Lexend-' + n + '.ttf')); return b.readUInt32BE(0) === 0x00010000 && b.includes(Buffer.from('Lexend-' + n)) && views.includes('"Lexend-' + n + '"') && ['ios-wrapper/native/LiftWidgets/Info.plist', 'fuel2-ios/native/FuelWidgets/Info.plist'].every((f) => new RegExp('UIAppFonts</key>\\s*<array>[^\\n]*Lexend-' + n + '\\.ttf').test(read(f))); }));
    /* Solva Food went dark only with Solva's new look, so neither app has a light face to hand on, nor a button for one */
    const CI = eval('(' + ((fu.match(/var C = (\{ gold: \[[^}]*\});?/) || fu.match(/var C = (\{ gold: \[[^}]*\})/) || [])[1] || '{}') + ')'), up = (x) => '#' + [1, 3, 5].map((k) => ('0' + Math.round((parseInt(x.slice(k, k + 2), 16) + 255) / 2).toString(16)).slice(-2)).join('');
    ok('Solva Food\'s seven colours are its widgets\' own, which are Solva\'s: the colour, the lighter one, and half way from that to white', Object.keys(WL).length === 7 && Object.keys(WL).every((k) => CI[k] && CI[k].join() === [WL[k][3], WL[k][2], up(WL[k][2])].join()), { CI, WL });
    ok('both apps are dark only: no button for light, no light face in the sheet, and the iPhone is told so', !/id="lfMode"/.test(lf) && !/data-mode="light"/.test(fu) && !/fuModeSet|prefers-color-scheme/.test(fu) && /UIUserInterfaceStyle string Dark/.test(read('.github/workflows/fuel2-testflight.yml')) && JSON.parse(read('fuel2-ios/capacitor.config.json')).ios.backgroundColor === '#000000' && JSON.parse(read('fuel2/manifest.json')).theme_color === '#000000');
  }
  /* THE NAME IS DRAWN ONE WAY, on request: lfName and lfNameSet are the only place it is given a face */
  {
    const lf = read('lift/index.html'), st = read('solva/story.js');
    ok('Solva is written one way wherever it is drawn: one capital, one face, one light', !/['"]SOLVA['"]/.test(lf + st) && !/\bT\('Solva'/.test(lf) && (lf.match(/fillText\('Solva'/g) || []).length === 3 && /'650 ' \+ px \+ 'px Inter/.test(lf), (lf.match(/fillText\('Solva'/g) || []).length);
  }
  /* THE NEW SITE'S COPIES ARE COPIES: its recap is the app's own drawing (tools/site/recap.py) and its phone is the gold standard one */
  {
    const lf = read('lift/index.html'), rc = read('solva/recap.js'), nm = (lf.match(/function lfName\(c[\s\S]*?\n\}/) || ['?'])[0];
    const used = [...new Set([...rc.matchAll(/\b((?:lf|LF_)\w+)/g)].map((q) => q[1]))].filter((n) => !new RegExp('(?:function |[,\\s]|var |const )' + n + '\\s*(?:\\(|=)').test(rc.replace(new RegExp('return ' + n + '\\(', 'g'), '')));
    ok('nothing the site\'s recap leans on was left behind in the app', used.length === 0, used);
    ok('the site\'s recap draws the name with the app\'s own code, and its iPhone is the gold standard one', rc.includes(nm) && read('solva/phone3d.js') === read('tools/iphone/phone3d.js') && /GeoNames/.test(read('solva/body/LICENSE.txt')) && /BodyParts3D/.test(read('solva/body/LICENSE.txt')) && /body\/LICENSE\.txt/.test(read('solva/stage.js')));
  }
  /* the font's licence travels with the font, and the marketing page stays on the website */
  const bw = read('fuel2-ios/build-www.sh');
  ok('fuel2: the app ships Inter with its licence, and without the marketing page', fs.existsSync(path.join(ROOT, 'arc/fonts/OFL.txt')) && /SIL OPEN FONT LICENSE Version 1\.1/.test(read('arc/fonts/OFL.txt')) && /The Inter Project Authors/.test(read('arc/fonts/OFL.txt')) && /cp \.\.\/arc\/fonts\/\* www\/arc\/fonts\//.test(bw) && /test -f www\/arc\/fonts\/OFL\.txt/.test(bw) && /rm -rf www\/fuel2\/about/.test(bw));
}

/* A TABLE THAT WAS TAKEN OUT WHILE SOMETHING STILL READ IT throws only when that page is opened: the picture on "how your period went" went with the old set-up card, and nothing said so until a phone with a cycle opened it */
['lift/index.html', 'fuel2/index.html'].forEach((f) => {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8'), code = src.slice(src.lastIndexOf('<script>')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''");
  const used = new Set([...code.matchAll(/(?<![\w.$])([A-Z]{2,}_[A-Z0-9_]+)(?!\s*:)\b/g)].map((m) => m[1])), made = new Set([...code.matchAll(/(?:\b(?:var|let|const)\s+|,\s*)([A-Z]{2,}_[A-Z0-9_]+)\s*=/g)].map((m) => m[1])), gone = [...used].filter((x) => !made.has(x) && !new RegExp('\\b(?:var|let|const)\\b[^;]*\\b' + x + '\\b').test(code));
  ok(f + ': every table it reads is there', gone.length === 0, gone);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
