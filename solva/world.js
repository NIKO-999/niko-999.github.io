/* WORLD. The Earth at night, lit by its real cities in the look's colour. One sphere, worked out per pixel from a camera that comes in close enough for a horizon and goes back far enough for the whole globe. Units are phone widths, y up, nought at the stage's middle. */
async function WORLD(cv) {
  const T = THREE, R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }), sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const img = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = n; }), E = await img('earth.webp');
  const pic = (i, m) => { const t = new T.Texture(i); t.minFilter = m ? T.LinearMipmapLinearFilter : T.LinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = !!m; t.premultiplyAlpha = false; if (m) { t.wrapS = T.RepeatWrapping; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); } t.needsUpdate = true; return t; };
  const V = (...a) => ({ value: new T['Vector' + a.length](...a) }), N = v => ({ value: v }), U = { res: V(0, 0), cen: V(0, 0), w: N(1), tm: N(0), ac: V(1, 1, 1), g: V(0, 0, 1), dist: N(4), rot: V(0, 0), light: N(1), out: N(0), sun: N(1), ecl: N(0), spark: V(0, 0, 0, 0), al: N(1), tE: N(pic(E, 1)) };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `precision highp float;
uniform vec2 res, cen, rot; uniform vec3 ac, g; uniform float w, tm, dist, light, out_, sun, ecl, al; uniform vec4 spark; uniform sampler2D tE;
float hs(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
/* the world in patches: which of them a point is in, so two patches in five can go dark together */
float patch_(vec3 n){ vec3 q = n * 4.2 + (vec3(n3(n * 9.0), n3(n * 9.0 + 7.0), n3(n * 9.0 + 13.0)) - .5) * .9, i = floor(q), f = fract(q); float b = 9.0, id = 0.0; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 c = vec3(float(x), float(y), float(z)), o = vec3(h3(i + c), h3(i + c + 31.0), h3(i + c + 57.0)); float d = dot(c + o - f, c + o - f); if (d < b) { b = d; id = h3(i + c + 11.0); } } return id; }
void main(){ vec2 s = (gl_FragCoord.xy - cen) / w, p = s - g.xy; float r = g.z, rho = length(p) / r, px = 1.3 / w / r; vec3 lt = mix(ac, vec3(1.0), .62), col = vec3(0.0); float a = 0.0; vec2 dir = p / max(1e-5, length(p));
  /* stars, only where there is sky */
  { vec2 q = gl_FragCoord.xy / res.y * 46.0, i = floor(q), f = fract(q) - .5; float h = hs(i); if (h > .86) { vec2 o = (vec2(hs(i + 3.1), hs(i + 8.7)) - .5) * .7; float st = smoothstep(.07 * (h - .8) * 6.0, 0.0, length(f - o)) * (h - .86) * 3.4; col += mix(vec3(1.0), ac, .35) * st; a = max(a, st); } }
  float top = .5 + .5 * dir.y, lit = mix(.22, 1.0, pow(top, 1.6)); lit = mix(lit, 1.0, ecl);
  if (rho < 1.0) {
    float al1 = asin(1.0 / dist), th = atan(rho * tan(al1)), ct = cos(th), st = sin(th), t = dist * ct - sqrt(max(0.0, 1.0 - dist * dist * st * st)); vec3 n = vec3(dir * st * t, dist - ct * t); float mu = clamp(dot(normalize(vec3(dir * st, -ct)), -n), 0.0, 1.0);
    float cl = cos(rot.y), sl = sin(rot.y); vec3 e = vec3(n.x, n.y * cl + n.z * sl, n.z * cl - n.y * sl); float lon = atan(e.x, e.z) + rot.x, lat = asin(clamp(e.y, -1.0, 1.0)); vec2 uv = vec2(lon / 6.2831853 + .5, lat / 3.14159265 + .5), gx = dFdx(uv), gy = dFdy(uv); gx.x -= floor(gx.x + .5); gy.x -= floor(gy.x + .5);
    vec3 T_ = textureGrad(tE, uv, gx * .8, gy * .8).rgb; vec3 wn = vec3(cos(lat) * sin(lon), e.y, cos(lat) * cos(lon));
    float land = T_.r, city = T_.g, halo = T_.b, grain = .55 + .9 * n3(wn * 420.0);
    float off = 0.0; if (out_ > .001) { float id = patch_(wn); off = step(id, .4) * smoothstep(0.0, .25, out_ * 1.25 - id * 2.4); }
    float cloud = smoothstep(.5, .85, n3(wn * 5.0 + vec3(tm * .02, 0.0, 0.0)) * .55 + n3(wn * 13.0) * .28 + n3(wn * 31.0) * .17);
    vec3 c = mix(ac * .022, ac * .075 + vec3(.006), land); c *= .75 + .5 * n3(wn * 60.0); c += mix(vec3(.05), ac * .12, .5) * cloud * (.35 + .65 * lit); c += ac * .05 * pow(mu, 2.0) * (1.0 - land) ;
    float L = light * (1.0 - off * .97) * (1.0 - cloud * .5); c += (ac * halo * .34 + mix(ac, lt, smoothstep(.25, .8, city)) * pow(city, 1.35) * 1.5 * grain + vec3(1.0) * pow(city, 5.0) * .5) * L; c += vec3(.05) * city * off;
    /* the air, thickest at the edge, brightest where the sun is behind it */
    float f = pow(1.0 - mu, 2.6), k = pow(1.0 - mu, 9.0); c = mix(c, c * .5, f * .6); c += (ac * f * .55 + lt * k * 1.15) * lit * sun; c = mix(c, vec3(0.0) + lt * pow(rho, 60.0) * .9 + ac * pow(rho, 14.0) * .35, ecl);
    float A = smoothstep(1.0, 1.0 - px, rho); col = mix(col, c, A); a = mix(a, 1.0, A); }
  { float d = (rho - 1.0) * r, o = smoothstep(1.0 - px, 1.0, rho); float gl = (exp(-max(0.0, d) * 34.0) * .75 + exp(-max(0.0, d) * 9.0) * .3 + exp(-max(0.0, d) * 3.2) * .1) * lit * sun; vec3 G = mix(ac, lt, exp(-max(0.0, d) * 60.0)) * gl;
    /* the eclipse: light standing out from behind it, and one bright bead */
    if (ecl > .001) { float an = atan(p.y, p.x), ry = n3(vec3(cos(an) * 3.0, sin(an) * 3.0, tm * .15)) * .6 + n3(vec3(cos(an) * 9.0, sin(an) * 9.0, tm * .2)) * .4; G += ac * exp(-max(0.0, d) * (11.0 - 7.0 * ry)) * .42 * ry * ecl; float bd = length(p - vec2(.62, .785) * r); G += (lt * exp(-bd * 26.0) * 1.2 + ac * exp(-bd * 7.0) * .5) * ecl; }
    col += G * o; a = max(a, min(1.0, max(G.r, max(G.g, G.b))) * o); }
  if (spark.w > .001) { float d = length(s - spark.xy); vec3 k = (vec3(1.0) * exp(-d * d / (spark.z * spark.z * .02)) + lt * exp(-d / spark.z * 7.0) * .7 + ac * exp(-d / spark.z * 2.6) * .4) * spark.w; col += k; a = max(a, min(1.0, max(k.r, max(k.g, k.b)))); }
  col = col / (1.0 + max(0.0, max(col.r, max(col.g, col.b)) - 1.0) * .5); gl_FragColor = vec4(min(col, 1.0) * al, clamp(a, 0.0, 1.0) * al); }`.replace(/out_/g, 'gone') });
  U.gone = U.out; const q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); let sz = '';
  return { draw(W, H, w, o) { const dp = Math.min(2, devicePixelRatio || 1), k = W + 'x' + H + dp; if (k != sz) { sz = k; R.setPixelRatio(dp); R.setSize(W, H, false); } U.res.value.set(W * dp, H * dp); U.cen.value.set(W * dp / 2, H * .37 * dp); U.w.value = w * dp; const c = CH(); U.ac.value.set(c[0] / 255, c[1] / 255, c[2] / 255); for (const n in o) { const v = o[n]; if (Array.isArray(v)) U[n].value.set(...v); else U[n].value = v; } R.render(sc, cam); } };
}
