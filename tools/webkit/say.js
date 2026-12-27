/* the sweep's answer as notes on the run, since its logs cannot be read from here */
const fs = require('fs'); const t = fs.readFileSync(process.argv[2], 'utf8'); let j; try { j = JSON.parse(t.slice(t.indexOf('{'))); } catch (e) { console.log('::notice title=no answer::' + JSON.stringify(t.slice(-1500))); process.exit(0); }
console.log('::notice title=opened ' + process.argv[3] + '::' + JSON.stringify({ browser: j.browser, viewports: j.viewports, listed: j.listed, opened: j.opened, never: j.never, faults: j.faults.length }));
const s = JSON.stringify(j.faults); for (let i = 0, n = 0; i < s.length && n < 8 && j.faults.length; i += 3000, n++) console.log('::notice title=faults ' + n + '::' + s.slice(i, i + 3000));
