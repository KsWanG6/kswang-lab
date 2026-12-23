"""
COF stills for the topic cards, rendered with Blender (Cycles).

  blender -b --factory-startup --python scripts/blender/cof.py -- OUT_DIR [--scene pec|ion] [--scale 0.5] [--samples 256]

  pec  OUT_DIR/cof.png      photoelectrode under visible light, with tumour markers
  ion  OUT_DIR/cof-ion.png  solid electrolyte: Li+ hopping along sulfonate groups in cut-open channels

The film is TpPa-1 (keto-enamine form; with one sulfonate per linker for "ion") in eclipsed stacking,
built from its real connectivity; one scene unit is one nanometre. Hydrogen atoms are left out for
clarity. Markers, charge carriers, ions, polysulfides and electrodes are schematic and not to scale.
"""
import math
import os
import random
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(argv[0])
opt = lambda name, default: argv[argv.index(name) + 1] if name in argv else default
TAU = math.tau
ION = opt('--scene', 'pec') == 'ion'
random.seed(4)

scene = bpy.context.scene
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)


# ---------------------------------------------------------------- helpers

def srgb(hex_):
    v = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v) + (1,)


def principled(name, color, rough, metal=0.0, glow=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if glow:
        b.inputs['Emission Color'].default_value = srgb(color)
        b.inputs['Emission Strength'].default_value = glow
    return m


def additive(name, color, strength, build):
    """Light that only adds to what is behind it. build(nt) returns the socket with its brightness."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out, both = nt.nodes.new('ShaderNodeOutputMaterial'), nt.nodes.new('ShaderNodeAddShader')
    clear, em = nt.nodes.new('ShaderNodeBsdfTransparent'), nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = srgb(color)
    nt.links.new(calc(nt, 'MULTIPLY', build(nt), strength), em.inputs['Strength'])
    nt.links.new(clear.outputs[0], both.inputs[0])
    nt.links.new(em.outputs[0], both.inputs[1])
    nt.links.new(both.outputs[0], out.inputs['Surface'])
    return m


def calc(nt, op, a, b):
    n = nt.nodes.new('ShaderNodeMath')
    n.operation = op
    n.use_clamp = op != 'MULTIPLY'
    for i, v in enumerate((a, b)):
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def add(op, mat, smooth=True, **kw):
    op(**kw)
    o = bpy.context.object
    o.data.materials.append(mat)
    if smooth:
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return o


def light_only(o):
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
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
# The camera sees plain navy, everything else a soft blue studio
path, pick = wt.nodes.new('ShaderNodeLightPath'), wt.nodes.new('ShaderNodeMix')
pick.data_type = 'RGBA'
colors = [x for x in pick.inputs if x.type == 'RGBA']
colors[0].default_value, colors[1].default_value = srgb('#7f8fc0'), srgb('#16244a')
wt.links.new(path.outputs['Is Camera Ray'], pick.inputs[0])
wt.links.new(next(x for x in pick.outputs if x.type == 'RGBA'), bg.inputs['Color'])
bg.inputs['Strength'].default_value = 0.6

# ---------------------------------------------------------------- COF film

NM = 0.1  # ångström to scene units
EDGE = 12.5 * NM  # Tp centre to Tp centre
PITCH = EDGE * math.sqrt(3)
LAYERS, GAP = 7 if ION else 4, 3.4 * NM
TOP = (LAYERS - 1) * GAP


def palette(tag, c, n, o, bond):
    return {
        'C': (0.7, principled('C' + tag, c, 0.32)),
        'N': (0.8, principled('N' + tag, n, 0.32)),
        'O': (0.8, principled('O' + tag, o, 0.32)),
        'bond': (0.42, principled('bond' + tag, bond, 0.4)),
    }


# The top sheet is bright and the ones below are dim, so the honeycomb stays readable at card size
BRIGHT = palette('', '#b79bff', '#58a6ff', '#ff6468', '#b79bff')
DIM = palette(' below', '#4a3a94', '#27508f', '#8c3350', '#4a3a94')
if ION:
    BRIGHT = palette('', '#5fd6ee', '#4f9dff', '#8fe6f2', '#5fd6ee')
    DIM = palette(' below', '#2a86a0', '#2b6fae', '#3695a9', '#2a86a0')
polar = lambda r, deg: Vector((r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg)), 0))


def turn(v, deg):
    a = math.radians(deg)
    return Vector((v.x * math.cos(a) - v.y * math.sin(a), v.x * math.sin(a) + v.y * math.cos(a), 0))


def fuse(name, atoms, bonds, look):
    """Joins atoms and bonds into one mesh, to be shared by every copy."""
    parts = [add(sphere, look[e][1], segments=20, ring_count=10, radius=look[e][0] * NM, location=v * NM) for e, v in atoms]
    for a, b in bonds:
        s = add(tube, look['bond'][1], vertices=10, radius1=look['bond'][0] * NM, radius2=look['bond'][0] * NM, depth=(b - a).length * NM, location=(a + b) / 2 * NM)
        s.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
        parts.append(s)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    mesh = bpy.context.object.data
    mesh.name = name
    bpy.data.objects.remove(bpy.context.object)
    return mesh


# Node: the triketone ring with three C=O and three =CH-NH- arms, the first arm along +x
CH, N = Vector((2.9, 0, 0)), Vector((3.66, 1.09, 0))
ring = [polar(1.45, 60 * i) for i in range(6)]
atoms, bonds = [('C', v) for v in ring], [(ring[i], ring[(i + 1) % 6]) for i in range(6)]
for k in (0, 120, 240):
    ch, n, oxy = turn(CH, k), turn(N, k), polar(2.72, k + 60)
    atoms += [('C', ch), ('N', n), ('O', oxy)]
    bonds += [(polar(1.45, k), ch), (ch, n), (polar(1.45, k + 60), oxy)]
NODE = [fuse('Tp', atoms, bonds, look) for look in (DIM, BRIGHT)]

# Linker: the phenylene ring half way along an edge, with its bonds to both nitrogens
axis = N - Vector((EDGE / NM / 2, 0, 0))
lean = math.degrees(math.atan2(axis.y, axis.x))
ring = [polar(1.4, lean + 60 * i) for i in range(6)]
atoms, bonds = [('C', v) for v in ring], [(ring[i], ring[(i + 1) % 6]) for i in range(6)]
bonds += [(ring[0], axis), (ring[3], -axis)]
LINK = [fuse('Pa', atoms, bonds, look) for look in (DIM, BRIGHT)]

# Sulfonate on the linker, next to a nitrogen and reaching into the pore
SULFO = {
    'S': (0.95, principled('S', '#ffd84d', 0.35)),
    'O': (0.75, principled('O sulfonate', '#ff6078', 0.35)),
    'bond': (0.42, principled('bond sulfonate', '#ffb3bd', 0.4)),
}
out = polar(1, lean + 60)
sulfur, side = out * 3.18, Vector((-out.y, out.x, 0))
tips = [sulfur + out * 0.5 + (side * math.cos(t) + Vector((0, 0, math.sin(t)))) * 1.36 for t in (0.5, 0.5 + TAU / 3, 0.5 + 2 * TAU / 3)]
SO3 = fuse('SO3', [('S', sulfur)] + [('O', v) for v in tips], [(ring[1], sulfur)] + [(sulfur, v) for v in tips], SULFO) if ION else None

pore = lambda col, row: Vector(((col + (row % 2) / 2) * PITCH, row * EDGE * 1.5, 0))
nodes, links = {}, {}
for row in range(0, 13):
    for col in range(-10, 11):
        c = pore(col, row)
        corner = [c + polar(EDGE, 30 + 60 * i) for i in range(6)]
        for i in range(6):
            a, b = corner[i], corner[(i + 1) % 6]
            m = (a + b) / 2
            # One arm points straight out of the pore, the other two along its edges
            nodes[(round(a.x, 1), round(a.y, 1))] = (a, (30 + 60 * i) % 120)
            links[(round(m.x, 1), round(m.y, 1))] = (m, math.degrees(math.atan2(b.y - a.y, b.x - a.x)) % 180)

if ION:
    # Cut the film through the middle of the front pores, which opens their channels to the viewer
    nodes = {k: v for k, v in nodes.items() if v[0].y > -0.05}
    links = {k: v for k, v in links.items() if v[0].y > -0.05}


def place(mesh, at, deg, z):
    o = bpy.data.objects.new(mesh.name, mesh)
    scene.collection.objects.link(o)
    o.location = (at.x, at.y, z)
    o.rotation_euler.z = math.radians(deg)


for layer in range(LAYERS):
    z, top = layer * GAP, layer == LAYERS - 1
    for at, deg in nodes.values():
        place(NODE[top], at, deg, z)
    for at, deg in links.values():
        place(LINK[top], at, deg, z)
        if ION:
            place(SO3, at, deg + 180 * (layer % 2), z)  # neighbouring sheets point to opposite pores

# ---------------------------------------------------------------- ITO glass, or lithium metal

glass = principled('glass', '#1d3a63', 0.12)
ito = principled('ito', '#6fb7d8', 0.22, 0.75)
lithium = principled('lithium', '#c3cbdc', 0.34, 0.9)
FRONT = -0.9 if ION else -EDGE - 0.75
for mat, top, thick in ((lithium, -0.25, 1.6),) if ION else ((ito, -0.2, 0.1), (glass, -0.3, 1.6)):
    o = add(bpy.ops.mesh.primitive_cube_add, mat, smooth=False, size=1, location=(0, FRONT + 15, top - thick / 2))
    o.scale = (60, 30, thick)

# ---------------------------------------------------------------- camera

cam_d = bpy.data.cameras.new('cam')
cam = bpy.data.objects.new('cam', cam_d)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location = (0, -14, TOP + 7) if ION else (0, -11.2, 12.5)
AIM = Vector((0, 0.4, TOP - 0.42)) if ION else Vector((0, 0.65, TOP))
cam.rotation_euler = (AIM - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam_d.lens = float(opt('--lens', '50' if ION else '42'))
cam_d.shift_y = 0 if ION else -0.03  # flat picture for a flat card: from the electrons up to the markers
cam_d.dof.use_dof = True
cam_d.dof.focus_distance = (Vector((0, 0.2, TOP) if ION else (0, 0.6, TOP)) - cam.location).length
cam_d.dof.aperture_fstop = 0.11  # one unit here is a metre to Blender, hence the tiny number
VIEW = cam.rotation_euler.to_quaternion()

lamp('AREA', (-7, -6, 9), (0, 1, 0), 700, '#fff0dc', 5)
lamp('AREA', (9, -4, 5), (0, 1, 0), 260, '#b9a4ff', 4)
lamp('AREA', (0, 17, 9), (0, 4, 0), 500, '#5b82ff', 10)

# ---------------------------------------------------------------- visible light

HIT, SRC = Vector((0.3, 2.2, TOP)), Vector((4.6, 7.5, 12))


def beam(radius, power, strength):
    def edge(nt):
        w = nt.nodes.new('ShaderNodeLayerWeight')
        w.inputs['Blend'].default_value = 0.5
        # Fade out toward the film
        co, sep = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(co.outputs['Generated'], sep.inputs[0])
        fade = calc(nt, 'DIVIDE', sep.outputs['Z'], 0.3)
        return calc(nt, 'MULTIPLY', calc(nt, 'POWER', calc(nt, 'SUBTRACT', 1, w.outputs['Facing']), power), fade)
    o = light_only(add(tube, additive('beam', '#5f9bff', strength, edge), vertices=96, radius1=radius, radius2=radius * 0.7,
                       depth=(SRC - HIT).length, end_fill_type='NOTHING', location=(HIT + SRC) / 2))
    o.rotation_euler = (SRC - HIT).to_track_quat('Z', 'Y').to_euler()


def visible_light():
    beam(2.6, 2, 0.3)
    beam(1.3, 2.5, 0.4)
    spot = lamp('SPOT', SRC, HIT, 3800, '#5f95ff', 0.3)
    spot.data.spot_size = math.radians(27)
    spot.data.spot_blend = 0.8


# ---------------------------------------------------------------- charge carriers and markers


def halo(at, color, radius, strength):
    def fall(nt):
        co, ln = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeVectorMath')
        ln.operation = 'LENGTH'
        nt.links.new(co.outputs['Object'], ln.inputs[0])
        return calc(nt, 'POWER', calc(nt, 'SUBTRACT', 1, ln.outputs['Value']), 2.6)
    o = light_only(add(bpy.ops.mesh.primitive_circle_add, additive('halo', color, strength, fall), vertices=64, radius=1, fill_type='NGON'))
    o.location, o.scale, o.rotation_euler = at, (radius,) * 3, VIEW.to_euler()


electron = principled('electron', '#39d3ff', 0.3, glow=3)
hole = principled('hole', '#ff6f9c', 0.3, glow=2)


def carrier(mat, color, at):
    add(sphere, mat, segments=32, ring_count=16, radius=0.13, location=at)
    halo(Vector(at) + VIEW @ Vector((0, 0, 0.3)), color, 0.5, 1.3)


marker = principled('marker', '#ffb92e', 0.38)
next(n for n in marker.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Subsurface Weight'].default_value = 0.15


def protein(at, size, seed):
    """A lumpy globule standing in for a tumour marker protein."""
    rnd = random.Random(seed)
    ball = bpy.data.metaballs.new('protein')
    ball.resolution = ball.render_resolution = 0.05
    core = ball.elements.new()
    core.co, core.radius = (0, 0, 0), 0.85
    for i in range(60):
        d = Vector([rnd.gauss(0, 1) for _ in range(3)]).normalized() * rnd.uniform(0.5, 0.62)
        e = ball.elements.new()
        e.co, e.radius = d, rnd.uniform(0.24, 0.34)
    ball.materials.append(marker)
    o = bpy.data.objects.new(f'protein{seed}', ball)  # distinct names keep the blobs from merging
    scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    mesh.polygons.foreach_set('use_smooth', [True] * len(mesh.polygons))
    o = bpy.data.objects.new('marker', mesh)
    scene.collection.objects.link(o)
    o.location, o.scale = at, (size,) * 3


def polysulfide(at, yaw, roll, n=6):
    """A zigzag chain of sulfur atoms capped by two lithium ions, drawn oversized."""
    root = bpy.data.objects.new('polysulfide', None)
    scene.collection.objects.link(root)
    pts = [Vector(((i - (n - 1) / 2) * 0.27, 0.1 * math.sin(i * 1.9), 0.11 * (-1) ** i)) for i in range(n)]
    parts = [add(sphere, sulfur_yellow, segments=32, ring_count=16, radius=0.19, location=v) for v in pts]
    parts += [add(sphere, li, segments=32, ring_count=16, radius=0.12, location=pts[e] + Vector((d * 0.26, 0, 0.12))) for e, d in ((0, -1), (-1, 1))]
    for p in parts:
        p.parent = root
    root.location, root.rotation_euler = at, (0, roll, yaw)


def photoelectrode():
    visible_light()
    # Electrons gather in the ITO in front of the film, holes stay at the top surface
    for x in (-6.1, -4.3, -2.6, -0.9, 0.9, 2.7, 4.4, 6.2):
        carrier(electron, '#39d3ff', (x, FRONT + 0.3 + 0.12 * math.sin(x * 5), -0.05))
    for col, row in ((-1, 1), (1, 0), (2, 2), (-2, 2), (0, 3)):
        carrier(hole, '#ff6f9c', pore(col, row) + Vector((0, 0, TOP + 0.05)))
    protein(pore(0, 1) + Vector((-0.0, 0, TOP + 0.35)), 1.0, 1)
    protein(pore(-2, 1) + Vector((0, 0, TOP + 0.35)), 0.95, 2)
    protein(pore(2, 1) + Vector((-0.3, -0.7, TOP + 1.1)), 0.95, 3)
    protein(pore(-4, 3) + Vector((0, 0, TOP + 1.5)), 0.95, 5)


def electrolyte():
    lamp('AREA', (0, -9, 3), (0, 0, TOP / 2), 220, '#dff3ff', 6)
    # Li+ hops from wall to wall up the open channels, along a glowing track
    step = (TOP + 0.5) / 4
    for col in range(-3, 4):
        x0, flip = pore(col, 0).x, 1 if col % 2 else -1
        way = [Vector((x0 + flip * 0.3 * (-1) ** i, -0.05, -0.1 + i * step)) for i in range(5)]
        cu = bpy.data.curves.new('track', 'CURVE')
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution = '3D', 0.02, 4
        line = cu.splines.new('BEZIER')
        line.bezier_points.add(len(way) - 1)
        for q, v in zip(line.bezier_points, way):
            q.co, q.handle_left, q.handle_right = v, v - Vector((0, 0, step * 0.45)), v + Vector((0, 0, step * 0.45))
        cu.materials.append(track)
        o = bpy.data.objects.new('track', cu)
        scene.collection.objects.link(o)
        for i in ((1, 3) if col % 2 else (0, 2, 4)):
            add(sphere, li, segments=32, ring_count=16, radius=0.17, location=way[i])
            halo(way[i] + VIEW @ Vector((0, 0, 0.3)), '#4dff93', 0.55, 0.9)
    # Polysulfides stay above the pore mouths
    for x, y, z, yaw, roll in ((-3.5, 0.9, 0.75, 0.3, 0.2), (-0.6, 1.3, 0.8, -0.35, -0.15), (2.6, 0.8, 0.8, 0.2, -0.25), (5.2, 2.6, 0.9, -0.3, 0.2), (-5.6, 3, 0.9, 0.5, -0.2)):
        polysulfide((x, y, TOP + z), yaw, roll)


li = principled('li', '#22e070', 0.3, glow=0.45)
track = principled('track', '#22e070', 0.4, glow=0.8)
sulfur_yellow = principled('sulfur', '#ffd02e', 0.32)
electrolyte() if ION else photoelectrode()

# ---------------------------------------------------------------- render

prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == 'OPTIX'
r = scene.render
k = float(opt('--scale', '1'))
r.resolution_x, r.resolution_y, r.resolution_percentage = int(2560 * k), int(920 * k), 100
r.engine = 'CYCLES'
cy = scene.cycles
cy.device = 'GPU'
cy.samples = int(opt('--samples', '256'))
cy.use_denoising = True
cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces, cy.transparent_max_bounces = 6, 32
cy.sample_clamp_indirect = 4
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
r.image_settings.file_format = 'PNG'
r.filepath = os.path.join(OUT, 'cof-ion.png' if ION else 'cof.png')
bpy.ops.render.render(write_still=True)
