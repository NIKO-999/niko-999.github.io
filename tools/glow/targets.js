/* WHAT THE APP ASKS OF EACH MUSCLE A WEEK, at each of its three levels, by its own sum: the lines are lifted out of lift/index.html and run.   node targets.js   prints LV for site/words.js */
const fs = require('fs'), path = require('path'), h = fs.readFileSync(path.join(__dirname, '../../lift/index.html'), 'utf8');
const cut = (a, b) => { const i = h.indexOf(a); if (i < 0) throw new Error('gone from the app: ' + a); return h.slice(i, h.indexOf(b, i) + b.length); };
const map = h.match(/ZN_LS *= *(\[[^\]]*\]|\{[^}]*\})/), src = [cut('var ZG = {', '};'), cut('var ZX = {', '};'), cut('var ZNAME', '];\n'), cut('var LF_REF = {', '\n};'), cut('var LF_REF_DEF', ';'), cut('function zg()', '}'), cut('var LF_SMALL', '};'), cut('function zRange(', '\n}'), cut('function zVal(', '}\n')].join('\n');
const run = new Function('ls', 'S', 'function lfLs(){return ls}' + src + ';return { v: zVal, n: ZNAME, b: ZBLURB }'), LS = new Function('return ' + map[1])();
const M = ['Glutes', 'Quads', 'Triceps', 'Chest', 'Calves', 'Shoulders', 'Hamstrings', 'Back', 'Biceps', 'Abs'], o = [0, 1, 2].map((z) => { const r = run(LS[z], { gx: 'build', xp: 'some' }); return [r.n[z], r.b[z], M.map((m) => r.v(m, z))]; });
console.log('window.LV = ' + JSON.stringify(o) + ';');
