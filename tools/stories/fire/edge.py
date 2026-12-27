"""The part with no colour: one light runs round the edge of our flame in the dark, in one take. python3 edge.py <out> <w> <samples> <frame> [frame...] (30 a second)"""
import bpy, json, math, sys, os
from mathutils import Vector
A = sys.argv[1:]; OUT, W, SPP, FR = A[0], int(A[1]), int(A[2]), [float(x) for x in A[3:]]
D = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(D + '/outline.json'))
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
def ob(d, n): o = bpy.data.objects.new(n, d); S.collection.objects.link(o); return o
cu = bpy.data.curves.new('flame', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .16; cu.bevel_depth = .034; cu.bevel_resolution = 8; cu.offset = -.034
for q in L:
    sp = cu.splines.new('POLY'); sp.points.add(len(q['pts']) - 1); sp.use_cyclic_u = True
    for p, (x, y) in zip(sp.points, q['pts']): p.co = (x, y, 0, 1)
fl = ob(cu, 'flame')
m = bpy.data.materials.new('black'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (.012, .012, .013, 1); b.inputs['Roughness'].default_value = .2; b.inputs['Metallic'].default_value = 0; b.inputs['Specular IOR Level'].default_value = .9; b.inputs['Coat Weight'].default_value = .6; b.inputs['Coat Roughness'].default_value = .07
# the edge is polished and the flat face is satin, or every light that passes over is a smudge on it
N_, L_ = m.node_tree.nodes, m.node_tree.links; ge = N_.new('ShaderNodeNewGeometry'); sx = N_.new('ShaderNodeSeparateXYZ'); L_.new(ge.outputs['Normal'], sx.inputs[0])
for sock, lo, hi in (('Roughness', .2, .52), ('Coat Weight', .6, 0), ('Specular IOR Level', .9, .5)):
    mr = N_.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .93; mr.inputs['From Max'].default_value = .995; mr.inputs['To Min'].default_value = lo; mr.inputs['To Max'].default_value = hi; L_.new(sx.outputs[2], mr.inputs[0]); L_.new(mr.outputs[0], b.inputs[sock])
cu.materials.append(m)
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; S.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
def light(n, sx, sy): d = bpy.data.lights.new(n, 'AREA'); d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy; o = ob(d, n); o.visible_camera = False; return o
run, bar, rim = light('run', .32, .02), light('bar', .22, .02), light('rim', 3.0, .1)
# the light on the face is a card that fades to nothing at its edges, or it is a white square on the glass
bpy.ops.mesh.primitive_plane_add(size=1); sheen = bpy.context.object; sheen.scale = (3.4, 4.6, 1); sheen.visible_camera = False; sheen.visible_shadow = False; sheen.visible_diffuse = False
sm = bpy.data.materials.new('card'); sm.use_nodes = True; N, K_ = sm.node_tree.nodes, sm.node_tree.links; N.clear()
tc, mp, gr, pw, em, ou = [N.new('ShaderNode' + n) for n in ('TexCoord', 'Mapping', 'TexGradient', 'Math', 'Emission', 'OutputMaterial')]; gr.gradient_type = 'SPHERICAL'; mp.inputs['Scale'].default_value = (2, 2, 2); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.6
MU = N.new('ShaderNodeMath'); MU.operation = 'MULTIPLY'
K_.new(tc.outputs['Object'], mp.inputs[0]); K_.new(mp.outputs[0], gr.inputs[0]); K_.new(gr.outputs['Fac'], pw.inputs[0]); K_.new(pw.outputs[0], MU.inputs[0]); K_.new(MU.outputs[0], em.inputs['Strength']); K_.new(em.outputs[0], ou.inputs[0]); sheen.data.materials.append(sm)
cam = ob(bpy.data.cameras.new('c'), 'c'); cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36; cam.data.lens = 50; cam.data.dof.use_dof = True; S.camera = cam
ss = lambda x: 0 if x <= 0 else 1 if x >= 1 else x * x * (3 - 2 * x)
def key(t, K):
    """smooth through keys, no stops: monotone-ish catmull on uneven times"""
    if t <= K[0][0]: return K[0][1:]
    for i in range(len(K) - 1):
        a, c = K[i], K[i + 1]
        if t <= c[0]:
            u = (t - a[0]) / (c[0] - a[0]); p = K[max(0, i - 1)]; n = K[min(len(K) - 1, i + 2)]; r = []
            for j in range(1, len(a)):
                ma = (c[j] - p[j]) / max(1e-6, c[0] - p[0]) * (c[0] - a[0]) if i else 0; mb = (n[j] - a[j]) / max(1e-6, n[0] - a[0]) * (c[0] - a[0]) if i < len(K) - 2 else 0
                r.append((2*u**3-3*u**2+1)*a[j] + (u**3-2*u**2+u)*ma + (-2*u**3+3*u**2)*c[j] + (u**3-u**2)*mb)
            return r
    return K[-1][1:]
def ring(P):
    v = [Vector((x, y)) for x, y in P]; n = len(v); s = [0]
    for i in range(n): s.append(s[-1] + (v[(i + 1) % n] - v[i]).length)
    def at(d):
        d %= s[-1]; lo, hi = 0, n
        while hi - lo > 1:
            k = (lo + hi) // 2
            if s[k] <= d: lo = k
            else: hi = k
        u = (d - s[lo]) / (s[lo + 1] - s[lo]); p = v[lo].lerp(v[(lo + 1) % n], u); g = (v[(lo + 34) % n] - v[(lo - 33) % n]).normalized(); return p, g
    return at, s[-1], v, s
R = {q['hole']: ring(q['pts']) for q in L}
def near(h, x, y): at, T, v, s = R[h]; return s[min(range(len(v)), key=lambda i: (v[i] - Vector((x, y))).length)]
def inside(p):
    c = False; P = L[0]['pts'] if not L[0]['hole'] else L[1]['pts']; j = len(P) - 1
    for i in range(len(P)):
        if (P[i][1] > p[1]) != (P[j][1] > p[1]) and p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]: c = not c
        j = i
    return c
"""where along each edge the light is: by the places it passes, unwrapped"""
def path(h, K):
    T = R[h][1]; out = []; last = None
    for t, x, y in K:
        d = near(h, x, y)
        if last is not None:
            while d - last > T / 2: d -= T
            while d - last < -T / 2: d += T
        out.append((t, d)); last = d
    return out
RUN = path(False, [(0, -.80, -.45), (1.1, -.76, .05), (2.0, -.50, .43), (2.7, -.24, .20), (3.4, -.14, .45), (4.9, .12, 1.03), (5.8, .42, .52), (7.0, .80, -.2), (8.0, .60, -.8), (9.4, -.2, -1.08)])
BAR = path(True, [(4.6, .35, -.15), (5.6, .0, -.36), (6.6, -.38, -.14), (7.8, -.66, -.45), (9.2, -.3, -.8)])
def aim(o, at): o.rotation_euler = (Vector(at) - o.location).to_track_quat('-Z', 'Y').to_euler()
def place(o, h, d, off, z, pw):
    p, g = R[h][0](d); n = Vector((g.y, -g.x)); 
    if inside(p + n * .02) != h: n = -n
    o.location = (p.x + n.x * off, p.y + n.y * off, .16 + z); f = (Vector((p.x, p.y, .15)) - o.location).normalized(); x = Vector((g.x, g.y, 0)); y = f.cross(x) * -1
    from mathutils import Matrix
    M = Matrix((x, x.cross(f) * 1.0, -f)).transposed(); 
    if M.determinant() < 0: M = Matrix((x, -x.cross(f), -f)).transposed()
    o.rotation_euler = M.to_euler(); o.data.energy = max(0, pw)
#           t     look x    y     dist  yaw   pitch roll
CAM = [(0,    -.66, -.10, 1.75, -38,  -14, -16), (2.0, -.46, .36, 1.70, -30, -6, -10), (3.4, -.10, .52, 1.95, -14, 6, 2), (4.9, .10, .86, 2.05, 16, 14, 9),
       (6.4, -.06, -.28, 2.35, 24, 2, 5), (7.8, 0, -.08, 4.4, 14, -5, 1), (9.2, 0, -.02, 6.35, 3, -1, 0), (10, 0, 0, 6.5, 0, 0, 0)]
def put(f):
    t = f / 30; x, y, d, yw, pt, ro = key(t, CAM); yw, pt, ro = map(math.radians, (yw, pt, ro))
    at = Vector((x, y, .1)); v = Vector((math.sin(yw) * math.cos(pt), math.sin(pt), math.cos(yw) * math.cos(pt)))
    from mathutils import Quaternion, Matrix
    cam.location = at + v * d; rx = Vector((0, 1, 0)).cross(v).normalized(); q = Matrix((rx, v.cross(rx), v)).transposed().to_quaternion()
    cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = q @ Quaternion((0, 0, 1), ro)
    cam.data.dof.focus_distance = d; cam.data.dof.aperture_fstop = .9 + 1.6 * ss((d - 1.7) / 3)
    on = ss(t / .7); g = 1 - ss((t - 9.35) / .45)
    # each boom: the light flares as it reaches a point, then sinks into the dark
    fl_ = lambda c, w=.5: math.exp(-max(0, t - c) / w) if t >= c else math.exp((t - c) / .12)
    dip = 1 - .82 * ss((t - 2.35) / .35) * (1 - ss((t - 2.75) / .4)) - .9 * ss((t - 5.2) / .35) * (1 - ss((t - 5.9) / .6))
    place(run, False, key(t, RUN)[0], .05, .19, 1.7 * on * g * dip * (1.0 + 1.6 * fl_(2.0) + 2.0 * fl_(5.0)))
    place(bar, True, key(t, BAR)[0], .03, .19, .95 * ss((t - 5.1) / .7) * g * (1 + 1.2 * fl_(8.0)))
    # the wide ones: a hairline on the edges further off, and the face, last of all
    a = t * .33 - 1.2; rim.location = (2.4 * math.sin(a), 2.6, 1.0 + .8 * math.cos(a)); aim(rim, (0, 0, 0)); rim.data.energy = 7 * ss((t - 2.6) / 1.2) * g * (1 - .7 * ss((t - 5.2) / .4) * (1 - ss((t - 6.2) / 1)))
    k = ss((t - 8.0) / 1.5); sheen.location = (-4.6 + 3.0 * k, 1.6 - 1.0 * k, 3.6); aim(sheen, (0, 0, 0)); MU.inputs[1].default_value = 5 * ss((t - 7.9) / .9) * g
S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = SPP; C.use_adaptive_sampling = True; C.adaptive_threshold = float(os.environ.get('AT', .05)); C.max_bounces = 3; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.denoising_quality = os.environ.get('DQ', 'FAST'); C.denoising_prefilter = 'FAST'
S.render.resolution_x = W; S.render.resolution_y = W * 16 // 9; S.render.use_persistent_data = True; S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('TH', 4))
S.view_settings.view_transform = 'Raw'; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '16'
BX = json.load(open(D + '/box.json')) if os.path.exists(D + '/box.json') and W > 500 else None
def BOX(f):
    if not BX: return None
    k = [b for n, b in BX.items() if abs(int(n) - f) <= 10]; return min(b[0] for b in k), max(b[1] for b in k), min(b[2] for b in k), max(b[3] for b in k)
import time; os.makedirs(OUT, exist_ok=True)
for f in FR:
    fn = f'{OUT}/{int(f):04d}.exr'
    if os.path.exists(fn): continue
    put(f); bx = BOX(f)
    if bx: S.render.use_border = True; S.render.use_crop_to_border = False; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = bx
    S.render.filepath = fn; t0 = time.time(); bpy.ops.render.render(write_still=True); print('FRAME', int(f), round(time.time() - t0, 1), flush=True)
