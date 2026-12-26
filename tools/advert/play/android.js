/* A PLAIN ANDROID PHONE, for anything about Google Play: an iPhone there would be the wrong phone. It is the gold standard one (tools/iphone/phone3d.js, which is not touched) with what makes it an iPhone taken off: squarer corners, a small round camera in the glass where the island is, and its buttons on the right side only.
     node android.js work/plw/phone.js          writes it, still as PHONE3D(renderer) */
const fs = require('fs'), path = require('path'); let s = fs.readFileSync(path.join(__dirname, '../../iphone/phone3d.js'), 'utf8');
for (const [a, b] of [
  ['SR = .14;', 'SR = .086;'],
  ["const R = [button(fR, .46, .30, .0085, 'metal'), button(fR, -.30, .30, .0004, 'shine')];", "const R = [button(fR, .52, .36, .0085, 'metal'), button(fR, .16, .17, .0085, 'metal')];"],
  [/const L = \[button\(fL, \.70[^\n]*\];/, 'const L = [];'],
  ['flat(.147, .0435, .0434, 14)', 'flat(.0235, .0235, .0234, 14)'], ['island.position.set(0, HH - .0775, .0008)', 'island.position.set(0, HH - .0590, .0008)'],
  ['new T.CircleGeometry(.017, 24), eyeM); eye.position.set(.098, 0, .0004)', 'new T.CircleGeometry(.0125, 24), eyeM); eye.position.set(0, 0, .0004)'],
]) { const n = typeof a === 'string' ? s.split(a).length - 1 : (s.match(a) || []).length; if (n !== 1) throw new Error(n + ' of ' + a); s = s.replace(a, () => b); }
fs.writeFileSync(process.argv[2], s);
