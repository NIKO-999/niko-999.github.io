"""THE GYM BEHIND "DESCRIBE YOUR SPLIT": concrete, rubber, a loaded bar and one ring of ember light, the light in the owner's own reference picture made real (Blender, Cycles).
     PYTHONPATH=lib python3 gym.py out.png 1080 1500 96         upright; 1760 1000 for a computer
   Metres. The camera stays back and level, and the middle is left empty because the phone stands there."""
import bpy, sys, math, random
from mathutils import Vector
A = sys.argv[1:]; OUT, W, H, SPP = A[0], int(A[1]), int(A[2]), int(A[3]); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
import addon_utils; addon_utils.enable('cycles'); sc.render.engine = 'CYCLES'
c = sc.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.max_bounces = 6; c.sample_clamp_indirect = 6
r = sc.render; r.resolution_x, r.resolution_y = W, H; r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '16'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .28
def mat(n, base=(.02, .02, .02), rough=.5, metal=0, coat=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; return m, m.node_tree, b
def nd(t, k, **v):
    n = t.nodes.new(k); [setattr(n, a, b) for a, b in v.items()]; return n
def noise(t, s, det=6, ro=.6):
    n = nd(t, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = det; n.inputs['Roughness'].default_value = ro; t.links.new(nd(t, 'ShaderNodeNewGeometry').outputs['Position'], n.inputs['Vector']); return n.outputs[0]
def ramp(t, f, *st):
    n = nd(t, 'ShaderNodeValToRGB'); e = n.color_ramp.elements
    while len(e) < len(st): e.new(.5)
    for q, (p, col) in zip(e, st): q.position = p; q.color = (col, col, col, 1) if isinstance(col, (int, float)) else (*col, 1)
    t.links.new(f, n.inputs[0]); return n.outputs[0]
def bump(t, b, h, s, d):
    n = nd(t, 'ShaderNodeBump'); n.inputs['Strength'].default_value = s; n.inputs['Distance'].default_value = d; t.links.new(h, n.inputs['Height'])
    if b.inputs['Normal'].links: t.links.new(b.inputs['Normal'].links[0].from_socket, n.inputs['Normal'])
    t.links.new(n.outputs[0], b.inputs['Normal'])
def mesh(n, v, f, m, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False):
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; me.materials.append(m)
    if smooth: [setattr(p, 'use_smooth', True) for p in me.polygons]
    return o
def box(n, sx, sy, sz, m, loc, bev=.004, rot=(0, 0, 0)):
    x, y, z = sx / 2, sy / 2, sz / 2; o = mesh(n, [(a, b, d) for a in (-x, x) for b in (-y, y) for d in (-z, z)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, loc, rot)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3
    return o
def lathe(n, prof, m, loc, axis='x', seg=96):
    """a profile of (along, radius) turned round its axis"""
    v = []; f = []; k = len(prof)
    for i in range(seg):
        a = math.tau * i / seg
        for (u, rr) in prof: p = (u, math.cos(a) * rr, math.sin(a) * rr); v.append(p if axis == 'x' else (p[1], p[0], p[2]) if axis == 'y' else (p[1], p[2], p[0]))
    for i in range(seg):
        for j in range(k - 1): a = i * k + j; b = ((i + 1) % seg) * k + j; f.append((a, a + 1, b + 1, b))
    o = mesh(n, v, f, m, loc, smooth=True); o.data.shade_auto_smooth(use_auto_smooth=True, angle=.6) if hasattr(o.data, 'shade_auto_smooth') else None; q = o.modifiers.new('e', 'EDGE_SPLIT'); q.split_angle = .62; return o
# the wall: cast concrete in panels, with the holes the ties left
Mw, t, b = mat('wall', rough=.86); n1 = noise(t, .9, 9); n2 = noise(t, 14, 8)
mx = nd(t, 'ShaderNodeMix', data_type='FLOAT'); mx.inputs[0].default_value = .35; t.links.new(n1, mx.inputs[2]); t.links.new(n2, mx.inputs[3]); t.links.new(ramp(t, mx.outputs[0], (.3, .055), (.55, .12), (.75, .19)), b.inputs['Base Color']); bump(t, b, n2, .22, .02); bump(t, b, n1, .3, .05)
for i in range(-4, 5):
    for j in range(0, 4): box('panel', 1.194, .1, 1.194, Mw, (i * 1.2, 2.25, .6 + j * 1.2), .006)
Mh = mat('hole', (.006, .006, .006), .9)[0]
for i in range(-4, 5):
    for j in range(0, 4):
        for a in (-.35, .35):
            for d in (-.35, .35): lathe('tie', [(-.004, 0), (-.004, .017), (.01, .021)], Mh, (i * 1.2 + a, 2.197, .6 + j * 1.2 + d), 'y', 24)
box('back', 14, .05, 5, Mh, (0, 2.36, 2.4), 0)
# the floor: rubber tiles, flecked, a little polished by feet
Mf, t, b = mat('floor', rough=.4); P = nd(t, 'ShaderNodeNewGeometry').outputs['Position']; vo = nd(t, 'ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 95; t.links.new(P, vo.inputs['Vector']); sp = nd(t, 'ShaderNodeSeparateColor'); t.links.new(vo.outputs['Color'], sp.inputs[0])
t.links.new(ramp(t, sp.outputs[0], (.0, .012), (.93, .016), (.95, .13), (1, .17)), b.inputs['Base Color']); t.links.new(ramp(t, noise(t, 2.6, 7), (.3, .22), (.7, .46)), b.inputs['Roughness']); bump(t, b, noise(t, 190, 3), .16, .004)
for i in range(-6, 7):
    for j in range(-5, 3): box('tile', .997, .997, .03, Mf, (i, j * 1.0 + .7, -.015), .003)
# the ring: one bright arc of it and the rest faint, as in the picture
def emit(n, col, s):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = s; t.links.new(e.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0]); return m
def arc(n, R, a0, a1, w, m, y, z, seg=220):
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = w; cu.bevel_resolution = 6; cu.use_fill_caps = True; s = cu.splines.new('POLY'); s.points.add(seg)
    for i, p in enumerate(s.points): a = math.radians(a0 + (a1 - a0) * i / seg); p.co = (math.sin(a) * R, y, z + math.cos(a) * R, 1)
    o = bpy.data.objects.new(n, cu); sc.collection.objects.link(o); cu.materials.append(m)
RZ, RR = 1.52, 1.27; ember = (1.0, .155, .030)
arc('bright', RR, -128, 62, .0125, emit('hot', (1.0, .235, .065), 95), 2.10, RZ); arc('faint', RR, 62, 232, .006, emit('low', ember, 9), 2.10, RZ); arc('mount', RR, 0, 360, .017, mat('alu', (.03, .03, .032), .4, 1)[0], 2.145, RZ)
# the bar on the floor, loaded: bumper plates, steel hubs, collars
Mr, t, b = mat('bumper', (.013, .013, .014), .52); bump(t, b, noise(t, 260, 3), .10, .002); t.links.new(ramp(t, noise(t, 9, 6), (.3, .42), (.7, .62)), b.inputs['Roughness'])
Ms, t, b = mat('steel', (.62, .62, .64), .24, 1); Mk = mat('knurl', (.40, .40, .42), .36, 1)[0]; Mo = mat('stripe', (.80, .115, .024), .5)[0]
def plate(x, y, z, R, w, s=1):
    """s: which way its face looks"""
    P = [(-w / 2, .052), (-w / 2, R * .40), (-w / 2 + .010, R * .44), (-w / 2 + .012, R * .80), (-w / 2, R * .85), (-w / 2, R - .012), (-w / 2 + .010, R)]; lathe('plate', P + [(-u, q) for u, q in reversed(P)], Mr, (x, y, z), 'x', 128)
    lathe('hub', [(-w / 2 - .0025, .026), (-w / 2 - .0025, .050), (-w / 2 + .002, .053), (w / 2 - .002, .053), (w / 2 + .0025, .050), (w / 2 + .0025, .026)], Ms, (x, y, z), 'x', 64)
    for q in (-1, 1): lathe('line', [(q * (w / 2 + .0006), R * .905), (q * (w / 2 + .0006), R * .925)], Mo, (x, y, z), 'x', 128)
BY, BZ = -.55, .225
lathe('shaft', [(-.655, 0), (-.655, .0145), (.655, .0145), (.655, 0)], Mk, (0, BY, BZ), 'x', 48)
for s in (-1, 1):
    lathe('collar', [(s * .640, .0145), (s * .640, .036), (s * .672, .036), (s * .672, .025), (s * 1.09, .025), (s * 1.09, 0)], Ms, (0, BY, BZ), 'x', 64); plate(s * .713, BY, BZ, .225, .072, s); plate(s * .782, BY, BZ, .225, .058, s); plate(s * .826, BY, BZ, .165, .028, s)
    lathe('lock', [(s * .846, .025), (s * .846, .043), (s * .885, .043), (s * .885, .025)], mat('lockm', (.05, .05, .052), .35, 1)[0], (0, BY, BZ), 'x', 64)
# the rack behind it, and dumbbells along the wall for the wide picture
Mu, t, b = mat('rack', (.014, .014, .015), .38, .2, .3)
for s in (-1, 1):
    for y in (.9, 1.75): box('post', .075, .075, 2.7, Mu, (s * 1.62, y, 1.35), .006); [lathe('peg', [(s * .0378, 0), (s * .0378, .012), (s * .030, .013)], Mh, (s * 1.62 - s * .0755, y, .3 + k * .1), 'x', 20) for k in range(24)]
    box('rail', .075, .85, .075, Mu, (s * 1.62, 1.32, 2.5), .006); box('foot', .075, .85, .075, Mu, (s * 1.62, 1.32, .05), .006)
Mx = mat('hex', (.016, .016, .017), .5)[0]
def bell(x, y, z, k):
    rr = .052 + .006 * k; L = .06 + .012 * k
    for q in (-1, 1): lathe('hex', [(q * (.06), 0), (q * .06, rr * .84), (q * .068, rr), (q * (.06 + L - .008), rr), (q * (.06 + L), rr * .84), (q * (.06 + L), 0)], Mx, (x, y, z), 'y', 6)
    lathe('grip', [(-.06, .015), (0, .0175), (.06, .015)], Ms, (x, y, z), 'y', 32)
for s in (-1, 1):
    for lv, z in enumerate((.42, .84)):
        box('shelf', 2.2, .34, .03, Mu, (s * 2.75, 1.85, z), .004)
        for i in range(9): bell(s * (1.78 + i * .235), 1.85, z + .015 + .052 + .006 * (i % 5 + (1 - lv) * 3), i % 5 + (1 - lv) * 3)
# light: the ring does the work. One long soft strip overhead so the black things have edges, and a breath from the camera's side
def area(loc, tgt, sx, sy, e, col):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = sx, sy, e, col; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = True
area((0, .5, 3.4), (0, -.6, 0), 4.4, .14, 60, (1, .80, .68))
for s in (-1, 1): area((s * 2.7, -1.6, 1.5), (s * .75, -.55, .2), .25, 1.5, 15, (1, .50, .28)); area((s * 3.4, .2, 2.6), (s * 2.8, 1.85, .7), 1.6, .2, 16, (1, .62, .42))
area((0, -4.6, 2.6), (0, 0, .4), 3, 1, 7, (1, .72, .58))
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.012, .008, .007, 1)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; tall = H > W
co.location = (0, -4.35, 1.02); cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.lens = 57 if tall else 50; cam.shift_y = .115 if tall else .085; co.rotation_euler = (math.radians(90), 0, 0)
cam.dof.use_dof = True; cam.dof.focus_distance = 3.8; cam.dof.aperture_fstop = 1.0
r.filepath = OUT; bpy.ops.render.render(write_still=True)
