"""THE WATCH, IN 3D, with any screen on it. Millimetres throughout: a 46 mm case, 39 wide, 9.7 deep.
     python watch.py screen.png out.png "tilt,turn,lean" [size px] [samples]
   CASE=silver|gold|graphite  BAND=black|sand  PH=.62 how much of the picture's height the watch and band take.
   Transparent ground. No logo and no brand text, on purpose, as on the phone."""
import bpy, sys, os, math
from mathutils import Euler, Vector
A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
SCREEN, OUT, POSE = A[0], A[1], [math.radians(float(v)) for v in A[2].split(',')]
SIZE = int(A[3]) if len(A) > 3 else 1000; SAMP = int(A[4]) if len(A) > 4 else 96
W, H, R = 39.0, 46.0, 12.2
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

def mat(name, base, metal=0, rough=.3, coat=0, emit=None, spec=.5, aniso=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .03; b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Anisotropic'].default_value = aniso
    return m
CASE = os.environ.get('CASE', 'silver')
M_case = mat('case', {'gold': (.83, .54, .27), 'graphite': (.16, .16, .165)}.get(CASE, (.80, .81, .83)), 1, .2)
M_crown = mat('crown', {'gold': (.72, .44, .20), 'graphite': (.14, .14, .145)}.get(CASE, (.70, .71, .73)), 1, .24)
M_dark = mat('dark', (.012, .012, .013), 0, .35)
M_glass = mat('glass', (.0015, .0015, .0018), 0, .035, 1)
M_band = mat('band', (.018, .018, .02) if os.environ.get('BAND', 'black') == 'black' else (.46, .33, .2), 0, .52, 0, None, .42)
M_scr = mat('scr', (0, 0, 0), 0, .3, 0, None, .04)  # the lit part takes no glare: only the glass round it does
nt = M_scr.node_tree; im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.abspath(SCREEN)); im.interpolation = 'Cubic'; im.extension = 'EXTEND'
bs = nt.nodes['Principled BSDF']; nt.links.new(im.outputs['Color'], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 1.0

root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)
def add(name, verts, faces, m, smooth=True, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = root; me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if uv:
        l = me.uv_layers.new()
        for p in me.polygons:
            for li in p.loop_indices: l.data[li].uv = uv(me.vertices[me.loops[li].vertex_index].co)
    return o
def ring(w, h, r, z, n=28, k=2.35):
    """a rounded rectangle whose corners ease in, as the real case's do: a superellipse a corner"""
    P = []; r = max(r, .01)
    for q, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for i in range(n + 1):
            a = i / n * math.pi / 2; a = a if q % 2 == 0 else math.pi / 2 - a
            P.append((sx * (w / 2 - r + r * abs(math.cos(a)) ** (2 / k)), sy * (h / 2 - r + r * abs(math.sin(a)) ** (2 / k)), z))
    return P
def loft(name, prof, m, cap0=True, cap1=True, w=W, h=H, r=R):
    V, F = [], []; L = [ring(w - 2 * d, h - 2 * d, r - d * .93, z) for d, z in prof]; n = len(L[0])
    for q in L: V += q
    for j in range(len(L) - 1):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    if cap0: F.append(tuple(range(n - 1, -1, -1)))
    if cap1: F.append(tuple((len(L) - 1) * n + i for i in range(n)))
    return add(name, V, F, m)
# the case: its side is one soft bulge from the back round to the lip of the glass
side = [(4.4 * (1 - math.sin(t * math.pi / 2)) ** 1.15, -4.7 + 3.9 * (1 - math.cos(t * math.pi / 2))) for t in [i / 14 for i in range(15)]]
top = [(1.05 * (1 - math.cos(t * math.pi / 2)), .1 + 3.35 * math.sin(t * math.pi / 2)) for t in [i / 14 for i in range(15)]]
loft('case', side + top + [(1.35, 3.40), (1.5, 3.1)], M_case)
# the glass: flat in the middle, falling away to the metal all round
gl = [(1.38, 3.05), (1.36, 3.42)] + [(1.36 + 1.95 * (1 - math.cos(t * math.pi / 2)), 3.42 + 1.42 * math.sin(t * math.pi / 2)) for t in [i / 16 for i in range(1, 17)]]
loft('glass', gl, M_glass)
# what is lit: 208 x 248 points, under the flat of the glass
sw, sh = 32.4, 32.4 * 248 / 208
q = ring(sw, sh, 32.4 * 54 / 208, 4.852, 28, 2.2); add('lit', q, [tuple(range(len(q)))], M_scr, False, lambda c: (c.x / sw + .5, c.y / sh + .5))
# the back, a dark dome
loft('back', [(5.4, -4.6), (5.6, -5.2), (7.2, -5.9), (10, -6.3)], M_dark)

def tube(name, prof, y, z, m, n=96, groove=None, at=0):
    """turned round the x axis: prof is (x out from the side, radius)"""
    V, F = [], []
    for x, r in prof:
        for i in range(n):
            a = 2 * math.pi * i / n; g = r - (groove[1] if groove and groove[2] < x < groove[3] and i % 4 < 2 else 0); V.append((at + x, y + g * math.cos(a), z + g * math.sin(a)))
    for j in range(len(prof) - 1):
        for i in range(n): F.append((j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n))
    F.append(tuple(range(n))); F.append(tuple((len(prof) - 1) * n + i for i in range(n - 1, -1, -1))); return add(name, V, F, m, groove is None)
CY, CZ = 8.6, .35
tube('collar', [(-1.2, 3.75), (.12, 3.75), (.16, 3.6)], CY, CZ, M_dark, at=W / 2 - .12)
tube('crown', [(-1, 3.22), (.32, 3.22), (.36, 3.4), (1.62, 3.4), (1.66, 3.2)], CY, CZ, M_crown, 176, (0, .17, .34, 1.64), at=W / 2)
tube('crowncap', [(1.55, 3.24), (1.78, 3.16), (1.9, 2.95), (1.93, 2.5), (1.93, .02)], CY, CZ, M_case, at=W / 2)
# the side button: a pill let into the case, a hair proud
def pill(name, L, T, x0, x1, m, y=-6.6, z=.35, soft=.22):
    V, F = [], []; n = 24; rows = [(x0, 0), (x1 - soft, 0), (x1 - soft * .3, soft * .32), (x1, soft)]
    for x, d in rows:
        for s in (1, -1):
            for i in range(n + 1):
                a = math.pi * i / n + (0 if s > 0 else math.pi); r = T / 2 - d; V.append((x, y + s * (L - T) / 2 + r * math.sin(a), z + r * math.cos(a)))
    k = 2 * (n + 1)
    for j in range(len(rows) - 1):
        for i in range(k): F.append((j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i))
    F.append(tuple((len(rows) - 1) * k + i for i in range(k))); return add(name, V, F, m)
pill('slot', 12.6, 3.5, W / 2 - 1.5, W / 2 + .03, M_dark, soft=.02); pill('button', 12.1, 3.0, W / 2 - 1.4, W / 2 + .26, M_case)

# the band: one loop, wide where it meets the case and a little narrower at the back
def band():
    N, V, F = 120, [], []; cz, a, b, th, pts = -27.5, 28.5, 27.5, 2.5, []
    a0 = math.radians(47); a1 = 2 * math.pi - a0
    for i in range(N + 1):
        t = a0 + (a1 - a0) * i / N; y, z = a * math.sin(t), cz + b * math.cos(t); ny, nz = math.sin(t) / a, math.cos(t) / b; l = math.hypot(ny, nz); u = min(i, N - i) / N
        w = 25.6 + 6.2 * max(0, 1 - u / .055) ** 2 - 3.6 * min(1, u / .22); pts.append((y, z, ny / l, nz / l, w))
    M, e = 10, 1.25
    def cross(w):
        q = []
        for (sx, sy) in ((1, 1), (1, -1), (-1, -1), (-1, 1)):
            R1 = range(M + 1) if sx * sy < 0 else range(M, -1, -1)
            for i in R1:
                g = i * math.pi / (2 * M); q.append((sx * (w / 2 - e + e * math.cos(g)), sy * (th / 2 - e + e * math.sin(g))))
        return q
    for y, z, ny, nz, w in pts:
        for x, d in cross(w): V.append((x, y + ny * d, z + nz * d))
    k = 4 * (M + 1)
    for j in range(N):
        for i in range(k): F.append((j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i))
    F.append(tuple(range(k))); F.append(tuple(N * k + i for i in range(k - 1, -1, -1))); return add('band', V, F, M_band)
band()
root.rotation_euler = Euler((POSE[0], POSE[1], -POSE[2]), 'XYZ')

# light: a long soft box over the left, a strip down the right edge, a low warm fill. Seen in the metal, never in the picture
def area(loc, size, e, col=(1, 1, 1), aim=(0, 0, 0)):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = e; l.color = col; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); return o
K = 1000.
area((-95, 60, 95), (50, 150), 150 * K); area((130, 30, 45), (80, 190), 150 * K); area((90, -10, -70), (60, 160), 60 * K); area((10, 130, 20), (150, 30), 95 * K); area((-110, -40, -30), (40, 150), 80 * K); area((20, -130, 50), (140, 40), 35 * K, (1, .93, .84))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .012, .014, 1)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.lens = 85; cam.sensor_width = 36; PH = float(os.environ.get('PH', .8)); co.location = (0, 0, 72 / PH * 85 / 36); cam.clip_end = 2000
r = sc.render; r.engine = 'CYCLES'; r.resolution_x = r.resolution_y = SIZE; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = os.path.abspath(OUT)
c = sc.cycles; c.samples = SAMP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 8; c.use_adaptive_sampling = True; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THREADS', 4))
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
bpy.ops.render.render(write_still=True); print('DONE', OUT, flush=True)
