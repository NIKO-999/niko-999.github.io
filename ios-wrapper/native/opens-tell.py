# For opens-check.sh with TELL=1: the copy of the page in the simulated iPhone says what it is doing, over everything else. Never in a build.
import glob, sys
w = sys.argv[1]
s = open(w + '/index.html').read(); open(w + '/index.html', 'w').write(s + '<p style="color:#8af;font:22px sans-serif;margin:240px 24px">still on the first page, the one that only points at the app</p>')
T = """<script>(function(){var e=[],n=0,t=Date.now();addEventListener('error',function(x){e.push((x.message||'a file: '+((x.target||{}).src||(x.target||{}).href||''))+' '+(x.lineno||''))},true);addEventListener('unhandledrejection',function(x){e.push('promise '+x.reason)});(function f(){n++;requestAnimationFrame(f)})();
setInterval(function(){var d=document.getElementById('__tell');if(!d){d=document.createElement('div');d.id='__tell';d.style.cssText='position:fixed;left:8px;right:8px;top:62px;z-index:2147483647;background:#024;color:#fff;font:13px/1.35 sans-serif;padding:6px;white-space:pre-wrap;opacity:1';document.documentElement.appendChild(d)}
var b=document.body;d.textContent=[Math.round((Date.now()-t)/1000)+'s',document.visibilityState,document.readyState,'frames '+n,'size '+innerWidth+'x'+innerHeight,'body '+(b?b.children.length+' in it, '+getComputedStyle(b).opacity+' '+getComputedStyle(b).visibility+' '+b.className:'none'),location.pathname,e.slice(-5).join('\\n')].join(' | ')},500)})();</script>"""
for f in glob.glob(w + '/*/index.html'):
    s = open(f).read(); i = s.index('<head>') + 6; open(f, 'w').write(s[:i] + T + s[i:])
