#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════
   THE SUITE.

     npm test                 everything
     npm test bt models       just those
     CHROME=/path npm test    a browser somewhere else

   The runner owns the server. It used to be something you started by
   hand in another terminal, and the failure mode was silent and awful:
   the server dies, thirteen files report connection refused, and the
   output looks exactly like thirteen genuine regressions.
   ═══════════════════════════════════════════════════════════════ */
const { spawn, spawnSync } = require('child_process');
const net = require('net');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');

/* Order is deliberate. The static checks need no browser and take
   milliseconds, so a duplicate name or a clobbered class fails before
   anything spends a minute driving Chromium. `worker` is the second of
   those: a Worker is a function from a Request to a Response, so it
   runs in this process against a Map, with no account and no network.
   Nothing downstream depends on it — it is early because it is fast,
   and because it is the only file here guarding data that leaves the
   phone. The gauntlet goes last
   because it reports faults rather than passes and reads best as a
   closing summary. */
const SUITE = [
  'names', 'worker',
  'bt', 'models', 'restest', 'swingtest', 'psptest', 'aligntest',
  'logtest', 'journal', 'bintest', 'snaptest', 'daytest', 'intest',
  'lenstest', 'besttest', 'scratch', 'tiles',
  'checkin', 'habits', 'reminders', 'days', 'jade', 'schedule',
  'alignment', 'cadence', 'lift', 'liftfit', 'start', 'icloud', 'account', 'spare', 'icons', 'tutorials', 'smooth', 'fuel2', 'doors', 'gxt', 'svc',
  'gauntlet',
];

/* ── PARKED, AND NAMED RATHER THAN DROPPED ──
   Not run by `npm test`, on request. The point is that it is written
   down HERE: the guard below exists because a hardcoded list silently
   skips whatever is not in it, and quietly deleting a name from SUITE
   would have been exactly that failure done on purpose — three minutes
   off the run and no line anywhere saying three hundred assertions had
   stopped.

   The file is untouched and still runs when it is asked for by name
   (`npm test orrery`), because `want` checks the disk rather than
   SUITE. Parking is about the DEFAULT run, not about deleting a test:
   the day it is wanted back it moves one line up. */
const PARKED = ['orrery'];

/* The list above is ordered on purpose, so it cannot be a directory
   scan — but a hardcoded list SILENTLY SKIPS anything not in it, and it
   did: a new file was added, the suite reported "all green", and none
   of its assertions had run. Nothing is more expensive than a test that
   is not running and looks like it is. So the list is checked against
   the directory, and anything on disk that is not named here stops the
   run rather than being ignored. */
const HELPERS = new Set(['run', 'lib', 'seed']);
{
  const disk = fs.readdirSync(__dirname)
    .filter(f => f.endsWith('.js')).map(f => f.slice(0, -3))
    .filter(n => !HELPERS.has(n));
  const missing = disk.filter(n => !SUITE.includes(n) && !PARKED.includes(n));
  if (missing.length) {
    console.error(`\n  tests/ holds ${missing.join(', ')}, which the suite does not run.`);
    console.error('  Add it to SUITE in tests/run.js — where in the order is a decision.');
    console.error('  Or to PARKED, if it is deliberately not run.\n');
    process.exit(2);
  }
}

const want = process.argv.slice(2).filter(a => !a.startsWith('-'));
const files = (want.length ? want : SUITE).filter((n) => {
  if (fs.existsSync(path.join(__dirname, n + '.js'))) return true;
  console.error(`  no such test: ${n}`);
  return false;
});

const free = (port) => new Promise((res) => {
  const s = net.createServer();
  s.once('error', () => res(false));
  s.once('listening', () => s.close(() => res(true)));
  s.listen(port, '127.0.0.1');
});

async function findPort() {
  for (let p = 8901; p < 8951; p++) if (await free(p)) return p;
  console.error('No free port in 8901–8950.');
  process.exit(2);
}

const alive = (url) => new Promise((res) => {
  const req = require('http').get(url, (r) => { r.resume(); res(r.statusCode < 500); });
  req.on('error', () => res(false));
  req.setTimeout(500, () => { req.destroy(); res(false); });
});

(async () => {
  if (!spawnSync('python3', ['-c', 'pass']).status === 0) {
    console.error('python3 is needed to serve the files.');
    process.exit(2);
  }
  const port = await findPort();
  const base = `http://127.0.0.1:${port}`;
  const server = spawn('python3', ['-m', 'http.server', String(port), '--directory', ROOT],
    { stdio: 'ignore', detached: false });

  const stop = () => { try { server.kill('SIGTERM'); } catch (e) {} };
  process.on('exit', stop);
  process.on('SIGINT', () => { stop(); process.exit(130); });

  /* Wait for it rather than sleeping a guessed amount. */
  let up = false;
  for (let i = 0; i < 60 && !up; i++) {
    up = await alive(`${base}/trading/`);
    if (!up) await new Promise(r => setTimeout(r, 100));
  }
  if (!up) { stop(); console.error(`Server never came up on ${base}.`); process.exit(2); }

  console.log(`\n\x1b[1mserving ${ROOT}\x1b[0m on ${base}\n`);
  /* SAID OUT LOUD, EVERY RUN. A file that stops running without the
     output saying so is the bug this runner's own guard was written
     for, and parking one silently would be that bug wearing a
     decision's clothes. */
  if (!want.length && PARKED.length) {
    console.log(`  \x1b[2mparked: ${PARKED.join(', ')}`
      + ` — run by name to include\x1b[0m\n`);
  }

  const rows = [];
  let bad = 0;
  for (const name of files) {
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [path.join(__dirname, name + '.js')], {
      cwd: __dirname,
      env: { ...process.env, BASE_URL: base },
      encoding: 'utf8',
      /* Was 300s, and orrery grew past it — 280-odd assertions across a
         dozen browser contexts, several of which have to sit and watch
         a real 880ms flight settle. A file that trips this reports as
         "no summary", which reads exactly like a crash and is not one,
         so the number wants headroom rather than to sit on the edge of
         the longest file's real runtime. Lift reached 570s and then went
         past 600 on a slow machine, so it is 1500 now.
         And liftfit went past that on a machine with no graphics chip, where
         every 3D medal is drawn by the processor: 3000. */
      timeout: 3000000,
    });
    const out = (r.stdout || '') + (r.stderr || '');
    const secs = ((Date.now() - t0) / 1000).toFixed(1);

    /* Each file reports in its own shape; read whichever it used. The
       three shapes are historical — they were written months apart and
       rewriting twenty-two reporters to unify them would be churn
       against the one part of this repo that must not churn. */
    const m = out.match(/(\d+) passed, (\d+) failed/)
           || out.match(/PASS\s+(\d+)\s+FAIL\s+(\d+)/);
    const ticks = out.match(/^\s*✓ /gm);
    const bare = out.match(/^FAIL (\d+)\s*$/m);
    const faults = out.match(/FAULTS (\d+)/);

    let line, ill = r.status !== 0;
    if (m) {
      const [, p, f] = m;
      ill = ill || +f > 0;
      line = `${p} passed, ${f} failed`;
    } else if (bare && ticks) {
      ill = ill || +bare[1] > 0;
      line = `${ticks.length} passed, ${bare[1]} failed`;
    } else if (faults) {
      line = `${faults[1]} faults`;              // the gauntlet reports, it does not fail
    } else {
      ill = true;
      line = 'no summary — see output below';
    }
    if (ill) bad++;
    rows.push({ name, line, ill, secs, out });
    console.log(`  ${ill ? '\x1b[31m✗\x1b[0m' : '\x1b[32m✓\x1b[0m'} ${name.padEnd(11)} ${line.padEnd(24)} ${secs}s`);
    /* ── A FILE THAT CRASHED NEEDS ITS TAIL, NOT A FILTER ──
       Grepping for FAIL / Error is right for a file that RAN and
       reported failures. It is wrong for one that died: a Playwright
       error is a multi-line object and the only line in it matching
       /Error/ is `name: 'Error'` — the message, the selector and the
       stack all fall through the sieve. That has now cost two
       seven-minute round trips, each ending in a re-run of the file
       by hand against a server started by hand, which is exactly the
       thing this runner exists to remove.

       `no summary` is the tell: the file produced no count, so there
       are no failures to filter down to and the last thing it said
       is the whole of what there is. */
    if (ill && !m && !bare && !faults) {
      console.log(out.trimEnd().split('\n').slice(-24)
        .map(l => '      ' + l).join('\n'));
    } else if (ill) {
      console.log(out.split('\n').filter(l => /FAIL|✗|Error|error/.test(l)).slice(0, 12)
        .map(l => '      ' + l).join('\n'));
    }
  }

  stop();
  const total = rows.reduce((n, r) => {
    const m = r.line.match(/(\d+) passed/);
    return n + (m ? +m[1] : 0);
  }, 0);
  console.log(`\n\x1b[1m${total} assertions across ${rows.length} files\x1b[0m`
    + (bad ? `  —  \x1b[31m${bad} failing\x1b[0m\n` : '  —  all green\n'));
  process.exit(bad ? 1 : 0);
})();
