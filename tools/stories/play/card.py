"""The card, lit: python3 card.py -> import R; R.render(frame, w, samples) gives linear light. A flat card, so its light is worked out, not traced: soft boxes in the room, seen in the foil."""
import moderngl, numpy as np, cv2, math
FS = r'''#version 330
uniform sampler2D F, B, IC; uniform vec2 res, jit, lens; uniform mat3 M; uniform vec3 P; uniform float foc, fd, T, ig, m, g, dim, tphase, heatg; uniform vec4 Lp[5]; uniform vec4 Ls[5]; uniform vec3 Lc[5];
out vec4 o; const float TH = .013; const float PI = 3.14159265;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float HH, CR; uniform float edgeL;
float rr(vec2 p){ vec2 q = abs(p) - vec2(.5, HH) + CR; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - CR; }
float sg(float x){ return .5 + .5 * tanh(x); }
vec3 room(vec3 p, vec3 r, float ro){ vec3 c = vec3(0);
  for (int i = 0; i < 5; i++){ float dz = Lp[i].z - p.z; if (r.z < .02) continue; vec2 h = p.xy + r.xy * dz / r.z - Lp[i].xy; float ca = cos(Lp[i].w), sa = sin(Lp[i].w); h = vec2(ca*h.x + sa*h.y, -sa*h.x + ca*h.y);
    float s = Ls[i].z + ro * dz * .9; float a = sg((h.x + Ls[i].x)/s) - sg((h.x - Ls[i].x)/s), b = sg((h.y + Ls[i].y)/s) - sg((h.y - Ls[i].y)/s); c += Lc[i] * Ls[i].w * a * b * smoothstep(.02, .25, r.z); }
  c += vec3(1.,.93,.88) * edgeL * (exp(-pow((abs(r.x) - .86) / .13, 2.)) + .10 * exp(-pow((abs(r.x) - .6) / .3, 2.))) * smoothstep(-.9, -.1, r.y) ;
  return c; }
vec3 ember(float x){ x = clamp(x, 0., 1.); vec3 a = vec3(.14,.008,.003), b = vec3(.72,.045,.009), c = vec3(1.,.14,.030), d = vec3(1.,.33,.13), e = vec3(1.,.80,.68);
  return x < .3 ? mix(a,b,x/.3) : x < .58 ? mix(b,c,(x-.3)/.28) : x < .82 ? mix(c,d,(x-.58)/.24) : mix(d,e,(x-.82)/.18); }
void main(){
  vec2 px = (gl_FragCoord.xy + jit - .5 * res) / res.x; vec3 rd = normalize(vec3(px, -foc)), ro = vec3(0); vec3 fp = rd * (fd / -rd.z); ro.xy += lens; rd = normalize(fp - ro);
  mat3 Mi = transpose(M); vec3 a = Mi * (ro - P), d = Mi * rd; HH = mix(.78, .5, m); CR = mix(.075, .225, m); o = vec4(0);
  float side = a.z > 0. ? 1. : -1.; vec3 n = vec3(0, 0, side), q; bool edge = false; float t = (side * TH - a.z) / d.z; q = a + d * t;
  if (t < 0. || rr(q.xy) > 0.){ // the rim
    if (abs(d.z) > .12){ vec2 q1 = (a + d * ((TH - a.z) / d.z)).xy, q2 = (a + d * ((-TH - a.z) / d.z)).xy; if (min(rr(q1), rr(q2)) > .03) return; }  // nowhere near it
    float bt = max((-.9 - 0. - a.x) / d.x, 0.); t = max(0., length(a) - 1.); bool hit = false;
    for (int i = 0; i < 60; i++){ q = a + d * t; vec2 w = vec2(rr(q.xy), abs(q.z) - TH); float s = length(max(w, 0.)) + min(max(w.x, w.y), 0.); if (s < .00025){ hit = true; break; } t += s; if (t > 14.) break; }
    if (!hit) return; float e = .001; n = normalize(vec3(rr(q.xy + vec2(e,0)) - rr(q.xy - vec2(e,0)), rr(q.xy + vec2(0,e)) - rr(q.xy - vec2(0,e)), 0.)); n = normalize(n + vec3(0, 0, .8 * q.z / TH)); edge = true; }
  float al = 1.; vec3 col = vec3(0), em = vec3(0); vec3 wp = M * q + P;
  if (edge){ vec3 r = reflect(M * d, normalize(M * n)); col = room(wp, r, .05) * vec3(.34,.31,.30); float dd = length(q.xy - vec2(0,.385)); al = smoothstep(ig, ig - .10, dd); em = ember(.62) * 1.6 * exp(-pow((dd - ig) / .045, 2.)) * heatg; if (g > 0.) { col *= 1. - g; } }
  else {
    vec2 p = q.xy; if (side < 0.) p.x = -p.x; vec2 hp = p; float e = 1. / 1800.; vec3 s, sx, sy; float cy = mix(.385, 0., m), sc = mix(1., .832 / .81, m);
    #define UV(z) vec2((z).x + .5, .5 - (z).y / 1.56)
    vec2 mp = (p - vec2(0, cy)) / sc + vec2(0, .385); vec3 A, X, Y;
    if (side > 0.){ A = texture(F, UV(p)).rgb; X = texture(F, UV(p + vec2(e,0))).rgb; Y = texture(F, UV(p + vec2(0,e))).rgb; if (m > 0.){ A.r = texture(F, UV(mp)).r; X.r = texture(F, UV(mp + vec2(e,0))).r; Y.r = texture(F, UV(mp + vec2(0,e))).r; if (abs(mp.y - .385) > .3 ) { A.r = X.r = Y.r = -.2; } A.gb = X.gb = Y.gb = vec2(-1); } }
    else { A = texture(B, UV(p)).rgb; X = texture(B, UV(p + vec2(e,0))).rgb; Y = texture(B, UV(p + vec2(0,e))).rgb; }
    vec2 gm = vec2(X.r - A.r, Y.r - A.r) / e, gn = vec2(X.g - A.g, Y.g - A.g) / e, gs = vec2(X.b - A.b, Y.b - A.b) / e;
    float isM = step(0., A.r), isN = step(0., A.g), isS = step(0., A.b), foil = max(isM, isN); vec2 gr = A.r > A.g ? gm : gn; float sd = max(A.r, A.g);
    // edges: everything foil stands a hair proud of the card
    float bw = .0042; vec2 tilt = vec2(0); tilt += -gr * 1.15 * exp(-pow((sd - .002) / bw, 2.)); float bd = -rr(q.xy); vec2 bg = -vec2(rr(q.xy + vec2(e,0)) - rr(q.xy - vec2(e,0)), rr(q.xy + vec2(0,e)) - rr(q.xy - vec2(0,e))) / (2.*e); if (side < 0.) bg.x = -bg.x; tilt += -bg * 1.3 * exp(-pow(bd / .0045, 2.));
    float gz = hash(floor(p * 2600.) + side * 7.), gy = hash(floor(p * 2600.) + 91.7);
    // the foil is cut in lines that follow the shape's own edge, like the rings on a plate
    float per = isM > .5 ? .0098 : .0098, ph = sd / per, w = fract(ph), cut = 0.; float line = 1.;
    if (isM > .5){ line = smoothstep(.0, .05, w) * smoothstep(.70, .65, w); line = max(line, step(sd, .0035)); tilt += gr * (w - .35) * .34 * line * step(.0035, sd); }
    float ro = foil > .5 ? mix(.20, .075, line) : .17; tilt += (vec2(gz, gy) - .5) * (foil > .5 ? .035 : .05);
    vec3 nn = normalize(vec3(tilt.x * (side), tilt.y, side)); if (side < 0.) nn = normalize(vec3(-tilt.x, tilt.y, side)); vec3 N = normalize(M * nn), V = -(M * d), r = reflect(-V, N); if (dot(N, V) < 0.) r = reflect(-V, normalize(M * vec3(0,0,side)));
    vec3 E = room(wp, r, ro); float fr = pow(1. - clamp(dot(N, V), 0., 1.), 5.);
    vec3 body = E * (.0145 + .5 * fr) * vec3(1., .955, .93) + vec3(.0022,.0019,.0018);
    // near a raised edge the card is a little darker
    body *= 1. - .55 * exp(-pow(max(0., -sd) / .008, 1.)) * (1. - foil);
    vec3 F0; if (side > 0.){ float k = .50 + .30 * sin(5.0 * r.x + 3.2 * r.y + 3.4 * p.x - 2.2 * p.y + tphase) + .14 * (dot(gr, normalize(vec2(.6, .8)))); F0 = ember(k); if (isM < .5) F0 = ember(clamp(k + .12, .45, .95)); } else { float k = .5 + .5 * sin(3.4 * r.x + 2. * r.y + 1.5 * p.x + tphase); F0 = mix(vec3(.86,.84,.83), vec3(1.,.80,.66), k * .6); }
    vec3 fo = E * F0 * mix(.10, 1., line) + F0 * .010;
    vec3 ink = E * vec3(.50,.47,.45) + vec3(.010,.0092,.0088);
    float aa = 1.; col = mix(body, fo, foil); col = mix(col, ink, isS);
    // it catches from the mark outwards
    if (side > 0.){ float dd = length((p - vec2(0,.385)) * vec2(1., .92)) + .03 * (ns(p * 9.) - .5); al = smoothstep(ig + .01, ig - .10, dd); float fz = exp(-pow((dd - ig + .03) / .055, 2.)); em = (ember(.60) * (2.6 * isM * line + 1.8 * isN + .8 * isS) + ember(.45) * .10) * fz * heatg; em += ember(.55) * isM * line * 1.3 * exp(-max(0., ig - dd) / .5) * heatg * step(dd, ig); }
    if (g > 0.){ vec2 iu = vec2(p.x + .5, .5 - p.y); vec3 c = pow(texture(IC, iu).rgb, vec3(2.2)); c = -log(max(vec3(.002), 1. - min(c, .985))) / 1.25; vec3 ik = -log(1. - vec3(.955,.93,.985)) / 1.25; c = mix(c, ik, isM); col = mix(col, c, g); }
  }
  o = vec4((col * dim * al + em), al);
}'''
class Card:
    def __init__(s, w):
        s.c = moderngl.create_context(standalone=True, backend='egl', require=330); s.w, s.h = w, w * 16 // 9; s.p = s.c.program(vertex_shader='#version 330\nin vec2 v;void main(){gl_Position=vec4(v,0,1);}', fragment_shader=FS)
        s.va = s.c.vertex_array(s.p, [(s.c.buffer(np.float32([-1, -1, 3, -1, -1, 3]).tobytes()), '2f', 'v')]); s.fb = s.c.framebuffer([s.c.texture((s.w, s.h), 4, dtype='f4')])
        for i, (n, fn) in enumerate((('F', 'front.npy'), ('B', 'back.npy'))):
            a = np.load(fn).astype('f4'); t = s.c.texture((a.shape[1], a.shape[0]), 3, a.tobytes(), dtype='f4'); t.repeat_x = t.repeat_y = False; t.filter = (moderngl.LINEAR, moderngl.LINEAR); t.use(i); s.p[n] = i; setattr(s, n, t)
        a = cv2.resize(cv2.imread('icon_ground.png')[..., ::-1], (1024, 1024), interpolation=cv2.INTER_AREA); t = s.c.texture((1024, 1024), 3, np.ascontiguousarray(a).tobytes()); t.repeat_x = t.repeat_y = False; t.build_mipmaps(); t.use(2); s.p['IC'] = 2; s.ic = t
        r = np.random.default_rng(1); s.r = r
    def set(s, k, v):
        if k in s.p: s.p[k].write(np.asarray(v, 'f4').tobytes()) if np.ndim(v) else setattr(s.p[k], 'value', float(v))
    def render(s, state, n):
        """state(q) for q in 0..1 of the shutter -> dict"""
        s.fb.use(); s.fb.clear(0, 0, 0, 0); s.c.enable(moderngl.BLEND); s.c.blend_func = moderngl.ONE, moderngl.ONE; G = 1.32471795724
        for i in range(n):
            a = state((i + .5) / n); u, v = (.5 + i / G) % 1, (.5 + i / G ** 2) % 1; an = i * 2.399963; q = math.sqrt((i + .5) / n) * a.pop('ap'); s.set('res', (s.w, s.h)); s.set('jit', (u - .5, v - .5)); s.set('lens', (q * math.cos(an), q * math.sin(an)))
            for k, z in a.items(): s.set(k, z)
            s.va.render(vertices=3)
        x = np.frombuffer(s.fb.read(components=4, dtype='f4'), 'f4').reshape(s.h, s.w, 4)[::-1] / n; return x[..., :3].copy(), x[..., 3].copy()
def rot(yaw, pitch, roll):
    cy, sy, cp, sp, cr, sr = *(f(yaw) for f in (math.cos, math.sin)), *(f(pitch) for f in (math.cos, math.sin)), *(f(roll) for f in (math.cos, math.sin))
    return np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
