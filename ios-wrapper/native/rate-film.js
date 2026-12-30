/* ONLY IN THE COPY THE FILM IS MADE OF (rate-film.sh), never in the app people get. The Rate Solva icon plays the medal here, over Home and a made-up record of fifty workouts, and from there on it is the app's own doing: the button, the wait and Apple's box. */
window.addEventListener('error', function (e) { document.title = 'ERR ' + e.message; var q = document.createElement('p'); q.textContent = 'FILM ERROR ' + e.message; q.style.cssText = 'position:fixed;left:0;top:60px;z-index:999999;background:#b00;color:#fff;margin:0'; document.body.appendChild(q); });
window.__film = function () {
  var day = 864e5, n0 = Date.now();
  S.sex = 'm'; S.cyQ = 2; S.tour = true; S.prog = 'ppl'; S.goal = 4; S.wo = [];
  for (var i = 0; i < 50; i++) { var d = new Date(n0 - Math.round((49 - i) * 1.75) * day), k = ymd(d), s = Date.parse(k + 'T07:30:00'); S.wo.push({ id: 'f' + i, d: k, s: s, e: s + 52 * 6e4, n: 'Strength & Conditioning', x: [{ id: 'bench', n: 'Bench press', sets: [{ w: 60 + Math.floor(i / 5) * 2.5, r: 8 }, { w: 60 + Math.floor(i / 5) * 2.5, r: 8 }] }, { id: 'legpress', n: 'Leg press', sets: [{ w: 140 + i, r: 10 }, { w: 140 + i, r: 10 }] }] }); }
  S.wkSum = S.moSum = S.wkDone = '9999-12-31'; lfNt.s = 1; try { localStorage.setItem('lift.note.v1', '{"r":1,"d":1,"w":1}'); localStorage.setItem('lift.stk.v1', '99'); localStorage.removeItem('lift.rate.v1'); } catch (e) {}
  lfBadges().concat(lfMedals()).forEach(function (x) { if (x.d) S.bseen[x.b.id] = 1; }); lfMsList(); lfSave();
  setInterval(function () { var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (/^(Push|Pull|Legs)( day)?( [AB12])?$/.test(w.currentNode.data.trim())) w.currentNode.data = 'Strength & Conditioning'; }, 60);
  setTimeout(function () { stack.slice().reverse().forEach(function (x) { x.close(true); }); lfGo('home'); lfRender(); }, 250);
  setTimeout(function () { lfUnlock({ x: { b: BADGE.wo50, d: ymd(today()) }, fresh: [] }); }, 2600);
  return Promise.resolve({ ok: true });
};
