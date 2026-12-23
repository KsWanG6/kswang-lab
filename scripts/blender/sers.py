"""
SERS hot-spot film for the home page, rendered with Blender (Cycles).

  blender -b --factory-startup --python scripts/blender/sers.py -- OUT_DIR [--frames 0,60,159] [--shard 0/2]
  blender -b --factory-startup --python scripts/blender/sers.py -- OUT_DIR --encode

The first form renders PNG frames (existing ones are skipped, so it can be resumed); the second
turns them into OUT_DIR/sers.mp4. Adding --hero wide, tall or share instead renders one still for the
top of the home page from the same models: OUT_DIR/hero-wide.png and so on.
"share" is the art for the link preview image (scripts/gen_og_image.py). Every motion repeats after LENGTH seconds, so the film loops.
The timing in settled() is mirrored in src/components/science/scenes.ts, which draws the live
spectrum on top: change both together. Schematic only: molecules are drawn far too large.
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(argv[0])
opt = lambda name, default: argv[argv.index(name) + 1] if name in argv else default

FPS, LENGTH = 30, 8
FRAMES = FPS * LENGTH
SIZE = (1280, 800)
TAU = math.tau
STEP = 2.34  # centre-to-centre distance of particles of radius 1
HERO = opt('--hero', None)
GAPS = [0, STEP, -STEP] + ([2 * STEP, -2 * STEP] if HERO else [])

scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = SIZE
scene.render.resolution_percentage = 100
scene.render.fps = FPS


def encode():
    ed = scene.sequence_editor_create()
    names = [f'{f:04d}.png' for f in range(FRAMES)]
    strip = ed.strips.new_image('film', os.path.join(OUT, names[0]), channel=1, frame_start=1)
    for n in names[1:]:
        strip.elements.append(n)
    scene.frame_start, scene.frame_end = 1, FRAMES
    # The frames already carry their final look
    scene.view_settings.view_transform = 'Standard'
    r = scene.render
    r.use_sequencer = True
    r.image_settings.media_type = 'VIDEO'
    r.image_settings.file_format = 'FFMPEG'
    r.ffmpeg.format = 'MPEG4'
    r.ffmpeg.codec = 'H264'
    r.ffmpeg.constant_rate_factor = opt('--crf', 'MEDIUM')
    r.ffmpeg.ffmpeg_preset = 'BEST'
    r.ffmpeg.gopsize = FPS
    r.ffmpeg.audio_codec = 'NONE'
    r.filepath = os.path.join(OUT, 'sers.mp4')
    r.use_file_extension = False
    bpy.ops.render.render(animation=True)


if '--encode' in argv:
    encode()
    sys.exit(0)

# ---------------------------------------------------------------- helpers

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)


def srgb(hex_):
    v = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v) + (1,)


def principled(name, color, rough, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m, m.node_tree, b


def additive(name, color, build):
    """Light that only adds to what is behind it. build(nt) returns the socket with its brightness."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out, add = nt.nodes.new('ShaderNodeOutputMaterial'), nt.nodes.new('ShaderNodeAddShader')
    clear, em = nt.nodes.new('ShaderNodeBsdfTransparent'), nt.nodes.new('ShaderNodeEmission')
    gain = nt.nodes.new('ShaderNodeMath')
    gain.operation = 'MULTIPLY'
    em.inputs['Color'].default_value = srgb(color)
    nt.links.new(build(nt), gain.inputs[0])
    nt.links.new(gain.outputs[0], em.inputs['Strength'])
    nt.links.new(clear.outputs[0], add.inputs[0])
    nt.links.new(em.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs['Surface'])
    return m, gain.inputs[1]


def math_node(nt, op, a, b):
    n = nt.nodes.new('ShaderNodeMath')
    n.operation = op
    n.use_clamp = op != 'MULTIPLY'
    for i, v in enumerate((a, b)):
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def add(op, mat, smooth=True, light_only=False, **kw):
    op(**kw)
    o = bpy.context.object
    o.data.materials.append(mat)
    if smooth:
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    if light_only:
        o.visible_shadow = o.visible_diffuse = False
    return o


sphere, tube = bpy.ops.mesh.primitive_uv_sphere_add, bpy.ops.mesh.primitive_cone_add


def lamp(kind, loc, target, energy, color, size):
    d = bpy.data.lights.new('lamp', kind)
    d.energy, d.color = energy, srgb(color)[:3]
    if kind == 'AREA':
        d.size = size
    else:
        d.shadow_soft_size = size
    o = bpy.data.objects.new('lamp', d)
    scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


# ---------------------------------------------------------------- stage

world = bpy.data.worlds.new('w')
scene.world = world
world.use_nodes = True
wt = world.node_tree
bg = next(n for n in wt.nodes if n.type == 'BACKGROUND')
# The camera sees plain navy; the gold reflects a soft warm-to-blue studio instead of darkness
path, pick = wt.nodes.new('ShaderNodeLightPath'), wt.nodes.new('ShaderNodeMix')
sky, xyz, co = wt.nodes.new('ShaderNodeValToRGB'), wt.nodes.new('ShaderNodeSeparateXYZ'), wt.nodes.new('ShaderNodeTexCoord')
pick.data_type = 'RGBA'
colors = [x for x in pick.inputs if x.type == 'RGBA']
sky.color_ramp.elements[0].color, sky.color_ramp.elements[1].color = srgb('#3a3330'), srgb('#8fa0c4')
mid = sky.color_ramp.elements.new(0.35)
mid.color = srgb('#c9a77c')
wt.links.new(co.outputs['Generated'], xyz.inputs[0])
wt.links.new(xyz.outputs['Z'], sky.inputs[0])
wt.links.new(path.outputs['Is Camera Ray'], pick.inputs[0])
wt.links.new(sky.outputs[0], colors[0])
colors[1].default_value = srgb('#16244a')
wt.links.new(next(x for x in pick.outputs if x.type == 'RGBA'), bg.inputs['Color'])

gold, nt, b = principled('gold', '#f3b13c', 0.2, 1)
noise, bump = nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeBump')
noise.inputs['Scale'].default_value = 7
noise.inputs['Detail'].default_value = 4
bump.inputs['Strength'].default_value = 0.1
bump.inputs['Distance'].default_value = 0.12
nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'], noise.inputs['Vector'])
nt.links.new(noise.outputs[0], bump.inputs['Height'])
nt.links.new(bump.outputs[0], b.inputs['Normal'])

first = add(sphere, gold, segments=96, ring_count=48, location=(STEP / 2, 0, 1))
for row in range(-5 if HERO else 0, 9):
    for i in range(-9, 9):
        x, y = (i + 0.5 + (row % 2) / 2) * STEP, row * STEP * 0.87
        if row < 0:
            # In front of the hot spots the rows line up, leaving lanes to look through
            x, y = (i + 0.5) * STEP + 0.12 * math.sin(i * 5 + row * 3), row * STEP + 0.1 * math.sin(i * 3 + row)
        if (x, y) == (STEP / 2, 0):
            continue
        o = first.copy()  # shares the mesh
        o.location = (x, y, 1)
        o.rotation_euler = (i * 1.3, row * 2.1, i + row)
        scene.collection.objects.link(o)

floor, _, _ = principled('floor', '#16233f', 0.28)
# Ends right behind the last row, so no bare floor shows at the horizon
add(bpy.ops.mesh.primitive_plane_add, floor, smooth=False, size=28, location=(0, 3.5, 0))

cam_d = bpy.data.cameras.new('cam')
cam = bpy.data.objects.new('cam', cam_d)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location = (-0.5, -16, 5.6)
AIM = Vector((-0.5, 0, 2.35))
cam.rotation_euler = (AIM - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam_d.lens = 58
cam_d.dof.use_dof = True
cam_d.dof.focus_distance = (Vector((0, -0.7, 1.2)) - cam.location).length
cam_d.dof.aperture_fstop = 0.09  # one unit here is a metre to Blender, hence the tiny number
VIEW = cam.rotation_euler.to_quaternion()

lamp('AREA', (-6, -7, 9), (0, 0, 1), 900, '#fff1d8', 5)
lamp('AREA', (8, -3, 5), (0, 0, 1), 260, '#8fb4ff', 4)
lamp('AREA', (0, 14, 10), (0, 2, 1), 900, '#4c7dff', 10)

# ---------------------------------------------------------------- laser

HIT, SRC = Vector((0, -0.1, 1.5)), Vector((5.2, 4, 11.5))
beam_turn = (SRC - HIT).to_track_quat('Z', 'Y')


def beam(r0, r1, power, strength):
    def edge(nt):
        w = nt.nodes.new('ShaderNodeLayerWeight')
        w.inputs['Blend'].default_value = 0.5
        # Fade out toward the sample end, so the beam melts into the hot spots
        co, sep = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(co.outputs['Generated'], sep.inputs[0])
        fade = math_node(nt, 'DIVIDE', sep.outputs['Z'], 0.22)
        return math_node(nt, 'MULTIPLY', math_node(nt, 'POWER', math_node(nt, 'SUBTRACT', 1, w.outputs['Facing']), power), fade)
    m, gain = additive('beam', '#35ff7c', edge)
    gain.default_value = strength
    length = (SRC - HIT).length
    o = add(tube, m, light_only=True, vertices=96, radius1=r0, radius2=r1, depth=length, end_fill_type='NOTHING',
            location=HIT + (SRC - HIT) / 2)
    o.rotation_euler = beam_turn.to_euler()
    o.visible_glossy = False


beam(2.5, 1.5, 2, 0.04)
beam(0.42, 0.3, 4, 0.16)
beam(0.13, 0.1, 3, 0.35)
spot = lamp('SPOT', SRC, HIT, 9000, '#35ff7c', 0.3)
spot.data.spot_size = math.radians(24)
spot.data.spot_blend = 0.9

# ---------------------------------------------------------------- molecules (4-mercaptobenzoic acid)

ATOM = {
    'C': (0.62, principled('C', '#39465c', 0.35)[0]),
    'H': (0.40, principled('H', '#eef3ff', 0.35)[0]),
    'S': (0.88, principled('S', '#ffd21f', 0.35)[0]),
    'O': (0.64, principled('O', '#ff4a4f', 0.35)[0]),
}
stick = principled('bond', '#a9b6cc', 0.4)[0]
SCALE = 0.17 if HERO else 0.115  # scene units per ångström
ring = [Vector((1.4 * math.sin(a), 1.4 - 1.4 * math.cos(a) + 1.77, 0)) for a in (i * TAU / 6 for i in range(6))]
hyd = [ring[i] + (ring[i] - Vector((0, 3.17, 0))).normalized() * 1.09 for i in (1, 2, 4, 5)]
top = ring[3] + Vector((0, 1.48, 0))
o1, o2 = top + Vector((-1.05, 0.62, 0)), top + Vector((1.16, 0.66, 0))
atoms = [('S', Vector((0, 0, 0)))] + [('C', v) for v in ring] + [('H', v) for v in hyd]
atoms += [('C', top), ('O', o1), ('O', o2), ('H', o2 + Vector((-0.1, 0.96, 0)))]
bonds = [(0, 1)] + [(1 + i, 1 + (i + 1) % 6) for i in range(6)] + [(2, 7), (3, 8), (5, 9), (6, 10)]
bonds += [(4, 11), (11, 12), (11, 13), (13, 14)]
CENTRE = Vector((0, 3.17, 0))


def molecule():
    root = bpy.data.objects.new('molecule', None)
    scene.collection.objects.link(root)
    root.rotation_mode = 'QUATERNION'
    root.scale = (SCALE,) * 3
    parts = [add(sphere, ATOM[e][1], segments=32, ring_count=16, radius=ATOM[e][0], location=v - CENTRE) for e, v in atoms]
    for i, j in bonds:
        a, c = atoms[i][1] - CENTRE, atoms[j][1] - CENTRE
        s = add(tube, stick, vertices=16, radius1=0.2, radius2=0.2, depth=(c - a).length, location=(a + c) / 2)
        s.rotation_euler = (c - a).to_track_quat('Z', 'Y').to_euler()
        parts.append(s)
    for p in parts:
        p.parent = root
    return root


# ---------------------------------------------------------------- hot spots and scattered light

def halo(color, radius, power):
    def fall(nt):
        co, ln = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeVectorMath')
        ln.operation = 'LENGTH'
        nt.links.new(co.outputs['Object'], ln.inputs[0])
        return math_node(nt, 'POWER', math_node(nt, 'SUBTRACT', 1, ln.outputs['Value']), power)
    m, gain = additive('halo', color, fall)
    o = add(bpy.ops.mesh.primitive_circle_add, m, light_only=True, vertices=64, radius=1, fill_type='NGON')
    o.scale = (radius,) * 3
    o.rotation_euler = VIEW.to_euler()
    o.visible_glossy = False
    return o, gain


def wave():
    def rim(nt):
        w = nt.nodes.new('ShaderNodeLayerWeight')
        w.inputs['Blend'].default_value = 0.5
        # Only the upper part: the light leaves toward the detector above
        co, sep = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(co.outputs['Object'], sep.inputs[0])
        up = math_node(nt, 'SUBTRACT', math_node(nt, 'MULTIPLY', sep.outputs['Z'], 1.7), 0.45)
        return math_node(nt, 'MULTIPLY', math_node(nt, 'POWER', w.outputs['Facing'], 9), up)
    m, gain = additive('wave', '#ff8f22', rim)
    o = add(sphere, m, light_only=True, segments=96, ring_count=48)
    o.visible_glossy = False
    return o, gain


TILT = math.radians(42)
AXIS = Vector((0, -math.sin(TILT), math.cos(TILT)))  # docked molecules lean out of the gap toward the viewer
DOCK = Matrix((Vector((1, 0, 0)), AXIS, Vector((1, 0, 0)).cross(AXIS))).transposed().to_quaternion()
FREE = [Vector((-0.2, -1.2, 3.5)), Vector((2.9, -1.0, 3.3)), Vector((-2.4, -1.3, 2.85)),
        Vector((4.3, -1.2, 3.1)), Vector((-4.0, -1.2, 3.2))]

sites = []
for i, gx in enumerate(GAPS):
    lit = lamp('POINT', (gx, -0.75, 1.55), (gx, 0, 0), 0, '#4dff93', 0.12)
    lit.visible_glossy = False
    sites.append(dict(gx=gx, mol=molecule(), core=halo('#5dffa0', 0.7, 2.5), wide=halo('#2dff78', 1.5, 2.6),
                      waves=[wave() for _ in range(3)], lit=lit))
    for h in ('core', 'wide'):
        sites[-1][h][0].location = Vector((gx, -0.1, 1.15))
    # The wide glow sits in front of the particles, like flare in a lens
    sites[-1]['wide'][0].location += VIEW @ Vector((0, 0, 1.6))


def ramp(s, a, c):
    x = min(1, max(0, (s - a) / (c - a)))
    return x * x * (3 - 2 * x)


def settled(i, s):
    """0 = free in solution, 1 = sitting in its hot spot. Mirrored in scenes.ts."""
    return ramp(s, 0.8 + i * 0.8, 2.4 + i * 0.8) * (1 - ramp(s, 6.4, 7.8))


def pose(s, bound=settled):
    w = TAU * s / LENGTH
    for i, h in enumerate(sites):
        inn = bound(i, s)
        sig = inn ** 3
        dock = Vector((h['gx'] - 0.05, 0, 1)) + AXIS * (0.14 + CENTRE.y * SCALE)
        roam = Vector((math.sin(w + i * 2) * 0.35 + math.sin(2 * w + i) * 0.12, math.sin(w + i * 4) * 0.25,
                       math.sin(2 * w + i * 1.7) * 0.14 + math.cos(w + i) * 0.14))
        # Arc over the particles instead of cutting through them
        h['mol'].location = (FREE[i] + roam).lerp(dock, inn) + Vector((0, -0.5, 0.25)) * math.sin(math.pi * inn)
        jig = Vector((math.sin(3 * w + i), math.sin(4 * w + 2 * i), 0)) * 0.05 * inn
        t1 = (1 - inn) * (0.9 * math.sin(w + i * 1.9) + 0.6) + jig.x
        t2 = (1 - inn) * 0.9 * math.sin(2 * w + i * 2.7) + jig.y
        h['mol'].rotation_quaternion = DOCK @ Quaternion((0, 0, 1), t1) @ Quaternion((0, 1, 0), t2)
        h['core'][1].default_value = 0.25 + 1.1 * sig
        h['wide'][1].default_value = 0.03 + 0.09 * sig
        h['lit'].data.energy = 2 + 8 * sig
        for j, (o, gain) in enumerate(h['waves']):
            u = (s / 2 + j / 3 + i * 0.13) % 1  # two seconds per wave: a whole number per loop
            o.location = (h['gx'], -0.3, 1.3)
            o.scale = (0.35 + u * 2.1,) * 3
            o.hide_render = sig < 0.004  # invisible shells still cost render time
            gain.default_value = 4 * sig * (1 - u) ** 1.6 * min(1, u * 6)


# ---------------------------------------------------------------- render

prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == 'OPTIX'
r = scene.render
r.engine = 'CYCLES'
r.use_persistent_data = True
cy = scene.cycles
cy.device = 'GPU'
cy.samples = int(opt('--samples', '32'))
cy.use_denoising = True
cy.denoiser = 'OPENIMAGEDENOISE'
cy.denoising_use_gpu = True
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.03
cy.max_bounces, cy.transparent_max_bounces = int(opt('--bounces', '6')), 32
cy.sample_clamp_indirect = 4
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = opt('--look', 'AgX - Medium High Contrast')
r.image_settings.file_format = 'PNG'



def hero(kind):
    """One still: the camera looks down the particle film, with the spectrum glowing above it."""
    wide = kind == 'wide'
    w, h = {'wide': (2560, 1600), 'tall': (1200, 2560), 'share': (1520, 1260)}[kind]
    k = float(opt('--scale', '1'))
    r.resolution_x, r.resolution_y = int(w * k), int(h * k)
    # Picture height over focal length, tilt below the horizon, distance to the middle hot spot
    view, tilt, dist = (1.1, 12.5, 13) if kind == 'tall' else (0.865, 14.1, 13)
    cam_d.sensor_fit, cam_d.sensor_height = 'VERTICAL', 24
    cam_d.lens = 24 / view
    if kind == 'share':
        cam_d.shift_x = -0.17  # molecules right of centre: the title covers the left
    down = math.radians(20)
    spot_at = Vector((0, -0.4, 1.3))
    cam.location = spot_at + Vector((0, -math.cos(down), math.sin(down))) * dist
    t = math.radians(tilt)
    cam.rotation_euler = Vector((0, math.cos(t), -math.sin(t))).to_track_quat('-Z', 'Y').to_euler()
    cam_d.dof.focus_distance = dist
    cam_d.dof.aperture_fstop = cam_d.lens / 1000 / 0.3
    # Three molecules are bound, two still drift in
    pose(5.2, lambda i, s: 1 if i < 3 else 0)

    for h_ in sites:
        h_['wide'][1].default_value *= 0.6

    # Spectrum of 4-MBA, the same bands as in scenes.ts, on a plane facing the camera
    bands = [(845, 0.1), (1080, 0.7), (1180, 0.12), (1400, 0.14), (1590, 0.66)]
    left, right, base, top = (0.07, 0.4, 0.33, 0.12) if wide else (0.08, 0.92, 0.335, 0.15)
    glows = () if kind == 'share' else ((0.016, 1.6, None), (0.085, 0.22, 2))
    for radius, strength, mat_power in glows:
        cu = bpy.data.curves.new('spectrum', 'CURVE')
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution = '3D', radius, 4
        line = cu.splines.new('POLY')
        n = 500
        line.points.add(n - 1)
        for i in range(n):
            u = i / (n - 1)
            v = 0.03 + 0.012 * math.sin(u * 9) + sum(a * math.exp(-(((u * 1200 + 600 - cm) / 14) ** 2)) for cm, a in bands)
            x, y = left + (right - left) * u, base + (top - base) * v / 0.75
            line.points[i].co = ((x - 0.5) * view * w / h * 12, (0.5 - y) * view * 12, -12, 1)

        def soft(nt, power=mat_power):
            lw = nt.nodes.new('ShaderNodeLayerWeight')
            lw.inputs['Blend'].default_value = 0.5
            return math_node(nt, 'POWER', math_node(nt, 'SUBTRACT', 1, lw.outputs['Facing']), power or 0.3)
        m, gain = additive('spectrum', '#4fd8f5', soft)
        gain.default_value = strength
        cu.materials.append(m)
        o = bpy.data.objects.new('spectrum', cu)
        scene.collection.objects.link(o)
        o.parent = cam
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    cy.samples = int(opt('--samples', '256'))
    r.filepath = os.path.join(OUT, f'hero-{kind}.png')
    bpy.ops.render.render(write_still=True)


if HERO:
    hero(HERO)
    sys.exit(0)

wanted = opt('--frames', None)
part, parts = (int(x) for x in opt('--shard', '0/1').split('/'))  # share the frames between processes
for f in [int(x) for x in wanted.split(',')] if wanted else range(part, FRAMES, parts):
    path = os.path.join(OUT, f'{f:04d}.png')
    if os.path.exists(path) and not wanted:
        continue
    pose(f / FPS)
    r.filepath = path
    bpy.ops.render.render(write_still=True)
