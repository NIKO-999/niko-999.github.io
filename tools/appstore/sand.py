"""THE SAND of the App Store photos, in the round: what the coach says to lift on the first one, the app's icon on the last. The app's own sand
(lfSand: a solid figure cut out of pale grains, a few of them ember) made of real grains, tools/advert/grains.py's.
     FONT=inter800.ttf SIZE=3.45,2.9 (how wide each line is) python3 sand.py OUT.png "150/× 9"  "tilt,turn,lean" WIDTH SAMPLES     two photos wide, its middle on the first one's
     python3 sand.py OUT.png ICON.png "tilt,turn,lean" WIDTH SAMPLES                         one photo wide
   One unit is 100 points of the photo. Clear behind."""
import sys, os, math; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../advert')); from grains import *
from PIL import Image; from mathutils import Matrix
out, what, at, PX, SPP = sys.argv[1], sys.argv[2], [math.radians(float(v)) for v in sys.argv[3].split(',')], int(sys.argv[4]), int(sys.argv[5])
ICON = what.endswith('.png'); FW, FH = (3.93, 4.6) if ICON else (7.86, 5.8); CX = 0 if ICON else -1.965; r = np.random.default_rng(5)
s = reset(PX, round(PX * FH / FW), SPP); s.render.film_transparent = True; s.cycles.adaptive_threshold = .02; s.cycles.denoising_quality = 'HIGH'; s.cycles.denoising_prefilter = 'ACCURATE'
def mesh(o):
    bpy.context.view_layer.update(); d = bpy.context.evaluated_depsgraph_get(); m = bpy.data.meshes.new_from_object(o.evaluated_get(d)); m.transform(o.matrix_world); bpy.data.objects.remove(o); return m
def tris(m):
    m.calc_loop_triangles(); v = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', v); t = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('vertices', t); return v.reshape(-1, 3)[t.reshape(-1, 3)].astype(float)
def on(T, n):
    """n places on it, evenly, and which way each faces"""
    c = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); a = np.linalg.norm(c, axis=1); i = r.choice(len(T), n, p=a / a.sum()); u, v = r.random(n), r.random(n); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]
    return T[i, 0] + u[:, None] * (T[i, 1] - T[i, 0]) + v[:, None] * (T[i, 2] - T[i, 0]), c[i] / a[i, None]
def put(m, name, col, rough=.9):
    o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); q = bpy.data.materials.new(name); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; m.materials.clear(); m.materials.append(q); return o
def body(cu, name='c'):
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o); return o
PALE, EMB = np.array([.86, .77, .69]), np.array([1, .27, .06])
if ICON:
    S_, n = 2.55, 1024; im = np.asarray(Image.open(what).convert('RGB').resize((n, n), Image.LANCZOS)).astype(float) / 255; L = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4)
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; sp = cu.splines.new('POLY'); R, h = .225 * S_, S_ / 2; q = [(sx * (h - R) + R * math.cos(a), sy * (h - R) + R * math.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in np.radians(np.linspace(a0, a0 + 90, 24))]
    sp.points.add(len(q) - 1); [setattr(p, 'co', (*v, 0, 1)) for p, v in zip(sp.points, q)]; sp.use_cyclic_u = True; cu.extrude = .17; cu.bevel_depth = .05; cu.offset = -.05; cu.bevel_resolution = 3
    m = mesh(body(cu)); T = tris(m); N = 330000; P, Nn = on(T, N); core = put(m, 'core', (.05, .018, .008), .3)
    # its face is the icon itself, clean; the sand only starts part of the way across
    nt = m.materials[0].node_tree; b = nt.nodes['Principled BSDF']; tc, mp, it = (nt.nodes.new('ShaderNode' + k) for k in ('TexCoord', 'Mapping', 'TexImage')); mp.inputs['Scale'].default_value = (1 / S_, 1 / S_, 1); mp.inputs['Location'].default_value = (.5, .5, 0); it.image = bpy.data.images.load(os.path.abspath(what)); it.extension = 'EXTEND'
    nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], it.inputs[0]); nt.links.new(it.outputs[0], b.inputs['Base Color']); nt.links.new(it.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .55; b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .16
    j = lambda v: np.clip(((v / S_ + .5) * n).astype(int), 0, n - 1); C = L[n - 1 - j(P[:, 1]), j(P[:, 0])]; mark = (im.min(2) > .55)[n - 1 - j(P[:, 1]), j(P[:, 0])] & (Nn[:, 2] > .5); w = r.random((N, 1))
    C = np.clip(C * (.6 + .9 * w) + .006, 0, 1); C[mark] = PALE * (.74 + .4 * w[mark]); sp_ = r.random(N) < .03; C[sp_ & ~mark] = np.array([.75, .56, .42]) * r.uniform(.5, 1.1, ((sp_ & ~mark).sum(), 1)); C[sp_ & mark] = EMB; FROM = .30
    edge = P[:, 0] / h + .10 * np.sin(P[:, 1] * 4.1) + .07 * np.sin(P[:, 1] * 9.3 + 1); keep = r.random(N) < np.clip((edge - .02) / .62, 0, 1) ** 1.5; P, Nn, C = P[keep], Nn[keep], C[keep]; N = len(P)
else:
    font = bpy.data.fonts.load(os.environ['FONT']); T, ms = [], []; rows = what.split('/')
    for k, w in enumerate(rows):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = w; cu.font = font; cu.size = 1; cu.align_x = 'CENTER'; cu.space_character = .97; cu.extrude = .115; cu.bevel_depth = .012; cu.bevel_resolution = 2; o = body(cu); bpy.context.view_layer.update(); x = o.dimensions.x; z = float(os.environ.get('SIZE', '3.3').split(',')[min(k, os.environ.get('SIZE', '3.3').count(','))]) / x; o.scale = (z, z, z ** 0 * 1.9); m = mesh(o); v = tris(m); ms.append((m, v[..., 1].min(), v[..., 1].max(), v[..., 0].min(), v[..., 0].max()))
    gap = .24; tot = sum(b - a for _, a, b, _, _ in ms) + gap * (len(ms) - 1); y = tot / 2
    for m, a, b, x0, x1 in ms: m.transform(Matrix.Translation((-(x0 + x1) / 2, y - b, 0))); y -= b - a + gap; T.append(tris(m)); put(m, 'core', (.30, .22, .17))
    T = np.concatenate(T); N = 300000; P, Nn = on(T, N); w = r.random((N, 1)); C = PALE * (.60 + .46 * w); q = r.random(N) < .03; C[q] = EMB * r.uniform(.7, 1.1, (q.sum(), 1)); FROM = .3
P = P + Nn * (r.random((N, 1)) * .014 - .004); size = r.uniform(.006, .0125, N) if ICON else r.uniform(.007, .0155, N)
# grains leaving it: off its right hand side, on one slow breath of wind, thinner the further they get
M = Matrix.Rotation(at[2], 3, 'Z') @ Matrix.Rotation(at[0], 3, 'X') @ Matrix.Rotation(at[1], 3, 'Y'); A = np.array(M); P = P @ A.T; hx = np.abs(P[:, 0]).max(); hy = np.abs(P[:, 1]).max()
go = np.clip((P[:, 0] / hx - FROM) / (1 - FROM), 0, 1); away = r.random(N) < (.42 if ICON else .34) * go ** 1.6; K = away.sum(); e = r.exponential(.55 if ICON else 1.05, K); p = P[away]
wave = lambda q, k: np.stack([np.sin(q[:, 1] * 1.7 * k + q[:, 2] * 1.3 + 1), np.sin(q[:, 0] * 1.35 * k + q[:, 2] * 1.1 + .4), np.cos(q[:, 0] * 1.2 * k + q[:, 1] * 1.6)], 1)
for _ in range(14): p = p + (e / 14)[:, None] * (np.array([1.0, .34, .12]) + .42 * wave(p, 1) + .18 * wave(p, 2.6))
P[away] = p + r.normal(size=(K, 3)) * (.03 * e)[:, None]; size[away] *= np.clip(1.15 - .13 * e, .45, 1.2); C[away] = np.where(r.random((K, 1)) < .5, EMB, PALE) * r.uniform(.6, 1.1, (K, 1)); heat = np.where(away, .10, .012)
me = bpy.data.meshes.new('sand'); me.from_pydata((P + np.array([CX, 0, 0])).tolist(), [], []); o = bpy.data.objects.new('sand', me); bpy.context.collection.objects.link(o)
for nm, ty, key, v in (('s', 'FLOAT', 'value', size), ('k', 'INT', 'value', r.integers(8, size=N)), ('rot', 'FLOAT_VECTOR', 'vector', r.uniform(0, 6.28, (N, 3))), ('col', 'FLOAT_COLOR', 'color', np.column_stack([np.clip(C, 0, 1), np.ones(N)])), ('heat', 'FLOAT', 'value', heat)): me.attributes.new(nm, ty, 'POINT').data.foreach_set(key, np.asarray(v, np.int32 if ty == 'INT' else np.float32).ravel())
for q in bpy.data.objects:
    if q.name.startswith('core'): q.matrix_world = Matrix.Translation((CX, 0, 0)) @ M.to_4x4()
m = bpy.data.materials.new('sandy'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .40; b.inputs['Specular IOR Level'].default_value = .6
for nm, to in (('col', ('Base Color', 'Emission Color')), ('heat', ('Emission Strength',))): a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_type = 'INSTANCER'; a.attribute_name = nm; [nt.links.new(a.outputs['Color' if nm == 'col' else 'Fac'], b.inputs[t]) for t in to]
col = bpy.data.collections.new('gr')
for i in range(8): q = shape(60 + i, 2); bpy.context.scene.collection.objects.unlink(q); q.data.materials.append(m); col.objects.link(q); q.data.polygons.foreach_set('use_smooth', [False] * len(q.data.polygons))
ng = bpy.data.node_groups.new('g', 'GeometryNodeTree'); [ng.interface.new_socket('Geometry', in_out=z, socket_type='NodeSocketGeometry') for z in ('INPUT', 'OUTPUT')]; A_, K_ = ng.nodes.new, ng.links.new; gi, go_, ip, ci = A_('NodeGroupInput'), A_('NodeGroupOutput'), A_('GeometryNodeInstanceOnPoints'), A_('GeometryNodeCollectionInfo')
ci.inputs['Collection'].default_value = col; ci.inputs['Separate Children'].default_value = ci.inputs['Reset Children'].default_value = ip.inputs['Pick Instance'].default_value = True
def attr(nm, ty): q = A_('GeometryNodeInputNamedAttribute'); q.data_type = ty; q.inputs['Name'].default_value = nm; return next(z for z in q.outputs if z.enabled and z.name == 'Attribute')
K_(gi.outputs[0], ip.inputs['Points']); K_(ci.outputs[0], ip.inputs['Instance']); K_(attr('k', 'INT'), ip.inputs['Instance Index']); K_(attr('rot', 'FLOAT_VECTOR'), ip.inputs['Rotation']); K_(attr('s', 'FLOAT'), ip.inputs['Scale']); K_(ip.outputs[0], go_.inputs[0]); o.modifiers.new('g', 'NODES').node_group = ng
# a warm white from the top left, ember from below and from behind it on the right: the light the photo itself stands in
G = (CX, 0, 0); g = 1.6 if ICON else 1
for p_, z, pw, c_ in (((-4.6, 4.2, 2.2) if ICON else (-3.6, 4.4, 3.4), (1.6, 1.6), 300 if ICON else 640, (1, .90, .82)), ((.6, -4.4, 1.6), (4.5, 1.2), 210, (1, .30, .08)), ((3.8, .6, -.6), (1, 4), 420, (1, .27, .06)), ((-3.8, -1.2, -.4), (.8, 4), 190, (1, .34, .12))): l = area('l', tuple(np.array(p_) + G), G, *z, pw * g, c_); l.visible_camera = False
bg = s.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.05, .028, .02, 1); bg.inputs[1].default_value = .5
c = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(cam); s.camera = cam; c.sensor_width = 36; c.sensor_fit = 'HORIZONTAL'; D = 15; c.lens = 36 * D / FW; cam.location = (0, 0, D); aim(cam, (0, 0, 0))
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - High Contrast'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '8'; s.render.filepath = out; bpy.ops.render.render(write_still=True)
