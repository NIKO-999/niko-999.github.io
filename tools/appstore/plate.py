"""THE PLATE the App Store photos open on, a real one in Blender: black rubber, a steel hub, Solva and 20 KG raised on it, ember light round its edge.
     python3 plate.py OUT.png "tilt,turn,lean" SIZE SAMPLES [LENS]
   Seen face on at 0,0,0, clear behind."""
import bpy, sys, math, os
from mathutils import Vector, Matrix
out, at, SIZE, SPP = sys.argv[1], [math.radians(float(v)) for v in sys.argv[2].split(',')], int(sys.argv[3]), int(sys.argv[4])
HERE = os.path.dirname(os.path.abspath(__file__)); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
def mat(n, col, rough, metal=0, bump=0, scale=60, coat=0, emit=None):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .25
    if emit: b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    if bump:
        nz = t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 8; bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .004
        tc = t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'], nz.inputs['Vector']); t.links.new(nz.outputs['Fac'], bp.inputs['Height']); t.links.new(bp.outputs['Normal'], b.inputs['Normal'])
        rp = t.nodes.new('ShaderNodeMapRange'); rp.inputs['To Min'].default_value = rough - .1; rp.inputs['To Max'].default_value = rough + .12; t.links.new(nz.outputs['Fac'], rp.inputs['Value']); t.links.new(rp.outputs['Result'], b.inputs['Roughness'])
    return m
RUB = mat('rubber', (.012, .011, .011), .46, 0, .5, 55); RUB2 = mat('raised', (.82, .77, .73), .38, 0, .25, 70); STEEL = mat('steel', (.62, .6, .58), .24, 1, .12, 30); EMB = mat('ember', (.9, .16, .03), .4, 0, 0, 1, .3, ((1, .12, .012), .8))
root = bpy.data.objects.new('plate', None); S.collection.objects.link(root)
def lathe(n, prof, m, seg=256, bev=.006):
    """prof is (radius, depth) going round the section; the plate faces +Z"""
    vs, fs = [], []; k = len(prof)
    for i in range(seg):
        a = 2 * math.pi * i / seg; vs += [(r * math.cos(a), r * math.sin(a), z) for r, z in prof]
    for i in range(seg):
        for j in range(k): fs.append((i * k + j, ((i + 1) % seg) * k + j, ((i + 1) % seg) * k + (j + 1) % k, i * k + (j + 1) % k))
    me = bpy.data.meshes.new(n); me.from_pydata(vs, [], fs); o = bpy.data.objects.new(n, me); S.collection.objects.link(o); o.parent = root; me.materials.append(m)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(20)
    for p in me.polygons: p.use_smooth = True
    return o
T = .15
lathe('body', [(.17, .10), (.30, .10), (.335, .055), (.74, .055), (.79, T), (.965, T), (1, T - .035), (1, -T + .035), (.965, -T), (.17, -T)], RUB, bev=.012)
lathe('band', [(.838, T - .01), (.838, T + .004), (.856, T + .004), (.856, T - .01)], EMB, bev=.002)
lathe('hub', [(.112, .125), (.2, .125), (.235, .1), (.235, .06), (.112, .06)], STEEL, bev=.008)
lathe('bore', [(.105, .12), (.114, .12), (.114, -T), (.105, -T)], STEEL, bev=.001)
FONT = bpy.data.fonts.load(os.environ['FONT'])
def word(t, size, r, mid, flip=False, track=1.0):
    """letters stood round the face, one at a time, on a circle"""
    w = []
    for ch in t:
        c = bpy.data.curves.new(ch, 'FONT'); c.body = ch; c.font = FONT; c.size = size; c.extrude = .012; c.bevel_depth = .003; c.bevel_resolution = 2; c.align_x = 'CENTER'; c.align_y = 'BOTTOM_BASELINE'; o = bpy.data.objects.new(ch, c); S.collection.objects.link(o); w.append(o)
    bpy.context.view_layer.update(); W = [(o.dimensions.x if o.data.body != ' ' else size * .28) + size * .055 * track for o in w]; tot = sum(W); x = -tot / 2; cap = size * .72
    for o, d in zip(w, W):
        s = (x + d / 2) / r; x += d; a = mid - s if not flip else mid + s; rr = r - cap / 2 if not flip else r + cap / 2
        o.parent = root; o.matrix_local = Matrix.Translation((rr * math.cos(a), rr * math.sin(a), .063)) @ Matrix.Rotation(a - math.pi / 2 + (math.pi if flip else 0), 4, 'Z'); o.data.materials.append(RUB2)
word('Solva', .34, .6, math.pi / 2); word('20 KG', .23, .57, -math.pi / 2, True, 1.6)
root.rotation_euler = (at[0], at[1], at[2])
def lamp(p, size, e, col, tgt=(0, 0, 0)):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(tgt) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
lamp((-1.6, 2.6, 2.4), (2.6, .7), 95, (1, .93, .88)); lamp((2.7, .5, -.4), (.6, 3), 260, (1, .27, .07)); lamp((-2.6, -1.2, -.5), (.6, 3), 190, (1, .3, .09)); lamp((.4, -2.8, 1.2), (3, .5), 60, (1, .34, .12)); lamp((1.8, 1.4, 3.4), (.5, 2.4), 34, (1, .85, .76))
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .012, .01, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
cam = bpy.data.cameras.new('c'); cam.lens = float(sys.argv[5]) if len(sys.argv) > 5 else 85; cam.sensor_width = 36; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); co.location = (0, 0, 2.3 * cam.lens / 36 + .2); S.camera = co
S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = SIZE; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - High Contrast'
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = out; bpy.ops.render.render(write_still=True)
