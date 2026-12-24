"""
Pictures of the five research areas and the 2D-material topics, rendered with Blender (Cycles).

  blender -b --factory-startup --python scripts/blender/areas.py -- OUT_DIR SCENE [--scale 0.5] [--samples 48]
  python scripts/blender/areas.py -- OUT_DIR SCENE        (with "pip install bpy", no Blender needed)

SCENE is biochip, nanobio, coatings, dendrimer, nanoarray or sheets; each writes OUT_DIR/SCENE.png.
They share the look of sers.py and cof.py: navy stage, warm key light, cool rim light. The colours
mean the same in every picture: gold is gold, silver is silver, green is the Raman laser, cyan and
violet are carbon sheets, frameworks and polymers. The pages crop these pictures both to a tall panel
and to a flat strip, so the subject sits in the middle and the rest runs off every edge.
Schematic only: sizes are not to scale.
"""
import math
import os
import random
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, KIND = os.path.abspath(argv[0]), argv[1]
opt = lambda name, default: argv[argv.index(name) + 1] if name in argv else default
TAU = math.tau
random.seed(7)
rng = np.random.default_rng(7)

scene = bpy.context.scene
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)


# ---------------------------------------------------------------- helpers

def srgb(hex_):
    v = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v) + (1,)


def principled(name, color, rough, metal=0.0, glow=0.0, bump=None, soft=0.0):
    """bump = (noise scale, strength), soft = subsurface weight"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Subsurface Weight'].default_value = soft
    if glow:
        b.inputs['Emission Color'].default_value = srgb(color)
        b.inputs['Emission Strength'].default_value = glow
    if bump:
        noise, bp = nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeBump')
        noise.inputs['Scale'].default_value = bump[0]
        noise.inputs['Detail'].default_value = 4
        bp.inputs['Strength'].default_value = bump[1]
        bp.inputs['Distance'].default_value = 0.1
        nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'], noise.inputs['Vector'])
        nt.links.new(noise.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], b.inputs['Normal'])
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


def smooth(o):
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return o


def add(op, mat, **kw):
    op(**kw)
    o = bpy.context.object
    o.data.materials.append(mat)
    return smooth(o)


def link(name, data):
    o = bpy.data.objects.new(name, data)
    scene.collection.objects.link(o)
    return o


def mesh(name, verts, faces, mat, shade=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.materials.append(mat)
    o = link(name, me)
    return smooth(o) if shade else o


def light_only(o):
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return o


sphere, tube = bpy.ops.mesh.primitive_uv_sphere_add, bpy.ops.mesh.primitive_cone_add


def balls(points, radius, mat, squash=1.0, segments=24):
    """One sphere at every point, as instances of a single mesh."""
    if not len(points):
        return
    host = mesh('points', points, [], mat)
    one = add(sphere, mat, segments=segments, ring_count=segments // 2, radius=radius)
    for v in one.data.vertices:
        v.co.z *= squash
    one.parent = host
    host.instance_type = 'VERTS'
    host.show_instancer_for_render = False
    return host


def sized_balls(points, radii, mat, steps=5, **kw):
    """Spheres of different sizes: rounded to a few sizes, one set of instances each."""
    points, radii = np.asarray(points), np.asarray(radii)
    edges = np.quantile(radii, np.linspace(0, 1, steps + 1))
    which = np.clip(np.searchsorted(edges, radii, side='right') - 1, 0, steps - 1)
    for k in range(steps):
        if (which == k).any():
            balls(points[which == k], float(radii[which == k].mean()), mat, **kw)


def rods(lines, radius, mat, taper=None):
    """Round rods along polylines, all in one curve object."""
    cu = bpy.data.curves.new('rods', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = '3D', radius, 3
    cu.use_fill_caps = True
    for pts in lines:
        s = cu.splines.new('POLY')
        s.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            s.points[i].co = (*p, 1)
            if taper:
                s.points[i].radius = 1 + (taper - 1) * i / (len(pts) - 1)
        s.use_smooth = True
    cu.materials.append(mat)
    return link('rods', cu)


def lamp(kind, loc, target, energy, color, size):
    d = bpy.data.lights.new('lamp', kind)
    d.energy, d.color = energy, srgb(color)[:3]
    if kind == 'AREA':
        d.size = size
    else:
        d.shadow_soft_size = size
    o = link('lamp', d)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def spread(n, box, gap, tries=60):
    """Random points in a flat box that keep their distance."""
    (x0, x1), (y0, y1) = box
    cells, pts = {}, []
    for _ in range(n * tries):
        if len(pts) == n:
            break
        x, y = random.uniform(x0, x1), random.uniform(y0, y1)
        c = (int(x // gap), int(y // gap))
        near = (q for i in (-1, 0, 1) for j in (-1, 0, 1) for q in cells.get((c[0] + i, c[1] + j), ()))
        if all((x - q[0]) ** 2 + (y - q[1]) ** 2 > gap * gap for q in near):
            cells.setdefault(c, []).append((x, y))
            pts.append((x, y))
    return np.array(pts)


# ---------------------------------------------------------------- stage and camera

world = bpy.data.worlds.new('w')
scene.world = world
world.use_nodes = True
wt = world.node_tree
bg = next(n for n in wt.nodes if n.type == 'BACKGROUND')
# The camera sees plain navy; the metals reflect a soft warm-to-blue studio instead of darkness
path, pick = wt.nodes.new('ShaderNodeLightPath'), wt.nodes.new('ShaderNodeMix')
sky, xyz, co = wt.nodes.new('ShaderNodeValToRGB'), wt.nodes.new('ShaderNodeSeparateXYZ'), wt.nodes.new('ShaderNodeTexCoord')
pick.data_type = 'RGBA'
colors = [x for x in pick.inputs if x.type == 'RGBA']
sky.color_ramp.elements[0].color, sky.color_ramp.elements[1].color = srgb('#2a2c3a'), srgb('#8fa0c4')
mid = sky.color_ramp.elements.new(0.35)
mid.color = srgb('#a89a90')
wt.links.new(co.outputs['Generated'], xyz.inputs[0])
wt.links.new(xyz.outputs['Z'], sky.inputs[0])
wt.links.new(path.outputs['Is Camera Ray'], pick.inputs[0])
wt.links.new(sky.outputs[0], colors[0])
colors[1].default_value = srgb('#16244a')
wt.links.new(next(x for x in pick.outputs if x.type == 'RGBA'), bg.inputs['Color'])
bg.inputs['Strength'].default_value = 0.7

cam_d = bpy.data.cameras.new('cam')
cam = link('cam', cam_d)
scene.camera = cam


def shoot(at, aim, lens, focus=None, blur=0.09):
    cam.location = at
    cam.rotation_euler = (Vector(aim) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam_d.lens = lens
    cam_d.dof.use_dof = True
    cam_d.dof.focus_distance = (Vector(focus or aim) - cam.location).length
    cam_d.dof.aperture_fstop = blur  # one unit here is a metre to Blender, hence the tiny number
    bpy.context.view_layer.update()


def studio(key=900, side=260, rim=900):
    lamp('AREA', (-6, -7, 9), (0, 0, 0), key, '#fff1d8', 5)
    lamp('AREA', (8, -3, 5), (0, 0, 0), side, '#8fb4ff', 4)
    lamp('AREA', (0, 14, 10), (0, 2, 0), rim, '#4c7dff', 10)


GREEN, VIOLET = '#35ff7c', '#a77bff'


def halo(at, color, radius, strength, power=2.6):
    def fall(nt):
        c, ln = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeVectorMath')
        ln.operation = 'LENGTH'
        nt.links.new(c.outputs['Object'], ln.inputs[0])
        return calc(nt, 'POWER', calc(nt, 'SUBTRACT', 1, ln.outputs['Value']), power)
    o = light_only(add(bpy.ops.mesh.primitive_circle_add, additive('halo', color, strength, fall), vertices=64, radius=1, fill_type='NGON'))
    # In front of the surface, like flare in a lens
    o.location = Vector(at) + (cam.location - Vector(at)).normalized() * radius
    o.scale, o.rotation_euler = (radius,) * 3, cam.rotation_euler


def laser(hit, color=GREEN, lean=(5.2, 4, 10), energy=5000, wide=1.0):
    """The beam of the home page picture: a soft cone around a bright core, melting into the sample."""
    hit, src = Vector(hit), Vector(hit) + Vector(lean)
    turn = (src - hit).to_track_quat('Z', 'Y').to_euler()
    for r0, r1, power, strength in ((1.5 * wide, 0.9 * wide, 2, 0.045), (0.34 * wide, 0.24 * wide, 4, 0.17), (0.1 * wide, 0.08 * wide, 3, 0.4)):
        def edge(nt, power=power):
            w = nt.nodes.new('ShaderNodeLayerWeight')
            w.inputs['Blend'].default_value = 0.5
            c, sep = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ')
            nt.links.new(c.outputs['Generated'], sep.inputs[0])
            fade = calc(nt, 'DIVIDE', sep.outputs['Z'], 0.12)
            return calc(nt, 'MULTIPLY', calc(nt, 'POWER', calc(nt, 'SUBTRACT', 1, w.outputs['Facing']), power), fade)
        o = light_only(add(tube, additive('beam', color, strength, edge), vertices=96, radius1=r0, radius2=r1,
                           depth=(src - hit).length, end_fill_type='NOTHING', location=(hit + src) / 2))
        o.rotation_euler = turn
    spot = lamp('SPOT', src, hit, energy, color, 0.25)
    spot.data.spot_size, spot.data.spot_blend = math.radians(9 * wide), 0.9


gold = principled('gold', '#f3b13c', 0.2, 1, bump=(7, 0.1))
silver = principled('silver', '#e6eaf2', 0.2, 1)
floor = principled('floor', '#16233f', 0.3)


# ---------------------------------------------------------------- 1. dual-mode chip

def biochip():
    """Screen-printed three-electrode strip on a bent film, gold islands on the working electrode."""
    shoot((-1.2, -7.6, 6.4), (0.05, 0.1, 0.1), 52, focus=(0, -0.3, 0.3), blur=0.16)
    studio(900, 260, 420)
    lift = lambda x: 0.035 * x * x - 0.02 * x

    nx, ny = 1500, 760
    x, y = np.meshgrid(np.linspace(-7.5, 4.2, nx), np.linspace(-2.75, 2.75, ny))
    r, a = np.hypot(x, y), np.degrees(np.arctan2(y, x))
    bar = lambda x0, x1, yc, half: np.maximum(np.maximum(x0 - x, x - x1), np.abs(y - yc) - half)
    arc = lambda rc, half, a0, a1: np.maximum(np.abs(r - rc) - half, np.maximum(a0 - a, a - a1) * rc * math.pi / 180)
    # Signed distances of the printed parts: leads run off to the left
    work = np.minimum(r - 1.12, bar(-8, -0.9, 0, 0.17))
    counter = np.minimum(arc(1.72, 0.24, -124, 90), bar(-8, -0.93, -1.443, 0.24))
    ref = np.minimum(arc(1.72, 0.24, 108, 145), bar(-8, -1.39, 1.011, 0.24))
    # Round joints where the leads meet the arcs
    joint = lambda deg, half: np.hypot(x - 1.72 * math.cos(math.radians(deg)), y - 1.72 * math.sin(math.radians(deg))) - half
    counter, ref = np.minimum(counter, joint(-123, 0.24)), np.minimum(ref, joint(144, 0.24))
    on = lambda d: 1 / (1 + np.exp(np.clip(d / 0.008, -40, 40)))
    carbon, ag = np.maximum(on(work), on(counter)), on(ref)
    z = lift(x) + 0.05 * np.maximum(carbon, ag)
    film, black, paste = (np.array(srgb(c)[:3]) for c in ('#1b2f56', '#262a35', '#c3cbd9'))
    col = film + (black - film) * carbon[..., None]
    col = col + (paste - col) * ag[..., None]
    i = np.arange(nx * ny).reshape(ny, nx)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    chip = principled('chip', '#ffffff', 0.3)
    me = bpy.data.meshes.new('chip')
    me.from_pydata(np.stack([x, y, z], -1).reshape(-1, 3).tolist(), [], faces.tolist())
    me.materials.append(chip)
    smooth(link('chip', me))
    for name, value in (('ink', col), ('metal', np.repeat(ag[..., None] * 0.9, 3, 2)), ('rough', np.repeat((0.16 + 0.3 * carbon + 0.2 * ag)[..., None], 3, 2))):
        at = me.attributes.new(name, 'FLOAT_COLOR', 'POINT')
        at.data.foreach_set('color', np.concatenate([value, np.ones((ny, nx, 1))], -1).astype(np.float32).ravel())
    nt = chip.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    for name, socket in (('ink', 'Base Color'), ('metal', 'Metallic'), ('rough', 'Roughness')):
        n = nt.nodes.new('ShaderNodeAttribute')
        n.attribute_name = name
        nt.links.new(n.outputs['Color'], b.inputs[socket])
    b.inputs['Coat Weight'].default_value = 0.25
    # Edge of the film, and the table under it
    xs = np.linspace(-7.5, 4.2, 120)
    edge = [(q, s, lift(q) - dz) for s in (-2.75, 2.75) for dz in (0, 0.1) for q in xs]
    n = len(xs)
    side = [(k + j, k + j + 1, k + n + j + 1, k + n + j) for k in (0, 2 * n) for j in range(n - 1)]
    mesh('edge', edge, side, principled('edge', '#5f9be8', 0.2, glow=0.15), True)
    add(bpy.ops.mesh.primitive_plane_add, floor, size=60, location=(0, 10, -0.35))

    p = spread(1500, ((-1.08, 1.08), (-1.08, 1.08)), 0.052)
    p = p[np.hypot(p[:, 0], p[:, 1]) < 1.06]
    size = rng.uniform(0.02, 0.034, len(p))
    sized_balls(np.c_[p, lift(p[:, 0]) + 0.05 + size * 0.45], size, gold, segments=20)
    laser((0, 0, 0.08), wide=0.7, energy=1100)
    halo((0, 0, 0.1), '#5dffa0', 0.7, 0.6)


# ---------------------------------------------------------------- 2. nano-bio

def lattice(nx, ny, bond):
    """Honeycomb: atom positions and bonds."""
    atoms, bonds, dx, dy = {}, [], bond * math.sqrt(3), bond * 1.5
    for j in range(-ny, ny):
        for i in range(-nx, nx):
            o = np.array([(i + (j % 2) / 2) * dx, j * dy])
            ring = [o + bond * np.array([math.sin(k * TAU / 6), math.cos(k * TAU / 6)]) for k in range(6)]
            for k in range(3):  # each hexagon brings half of its edges, the neighbours the rest
                bonds.append((ring[k], ring[k + 1]))
            for q in ring[:4]:
                atoms[tuple(np.round(q, 3))] = q
    return np.array(list(atoms.values())), bonds


def nanobio():
    """Fe3O4@Au core-shell particles on a graphene oxide sheet, holding bacteria."""
    shoot((0.2, -10.5, 7.2), (0, 0.1, 0.55), 50, focus=(0, -0.9, 0.9), blur=0.1)
    studio(800, 300, 1000)
    wave = lambda x, y: 0.16 * np.sin(x * 0.7 + 0.4) + 0.14 * np.cos(y * 0.8 + x * 0.25)
    sheet_c = principled('carbon', '#3fb7d6', 0.35)
    atoms, bonds = lattice(30, 26, 0.3)
    atoms = atoms + [0, 3]
    balls(np.c_[atoms, wave(atoms[:, 0], atoms[:, 1])], 0.055, sheet_c, segments=12)
    lines = []
    for p, q in bonds:
        p, q = p + [0, 3], q + [0, 3]
        lines.append([(*p, wave(*p)), (*q, wave(*q))])
    rods(lines, 0.026, sheet_c)
    add(bpy.ops.mesh.primitive_plane_add, floor, size=60, location=(0, 12, -1.1))

    skin = principled('bacterium', '#2f9e7c', 0.42, bump=(5, 0.35), soft=0.25)
    hair = principled('flagellum', '#7fd8bd', 0.5)
    shell, core = gold, principled('magnetite', '#20242e', 0.45, 0.5, bump=(9, 0.4))
    taken, held = [], []
    for at, yaw, half in (((-0.1, 0.1, 1.05), 14, 1.15), ((-3.7, 2.6, 1.0), -28, 1.0), ((3.5, 2.9, 1.0), 38, 1.05), ((-4.5, -2.3, 0.95), 40, 1.0), ((4.6, -1.9, 0.95), -24, 1.0)):
        rad = 0.72
        body = add(sphere, skin, segments=96, ring_count=64, radius=rad)
        for v in body.data.vertices:
            v.co.z += half if v.co.z > 1e-4 else -half if v.co.z < -1e-4 else 0
        turn = Matrix.Translation(at) @ Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'Y')
        body.matrix_world = turn
        taken.append((Vector(at), turn, half, rad))
        spots = []
        for _ in range(4000):
            t, ang = random.uniform(-half - 0.6, half + 0.6), random.uniform(0, TAU)
            over = max(0, abs(t) - half)
            rr = math.sqrt(max(0, rad * rad - over * over))
            d = Vector((rr * math.cos(ang), rr * math.sin(ang), over * math.copysign(1, t)))
            p = Vector((0, 0, max(-half, min(half, t)))) + d * (1 + 0.1 / rad)
            if all((p - q).length > 0.4 for q in spots):
                spots.append(p)
            if len(spots) > 30:
                break
        held += [tuple(turn @ p) for p in spots]
        tails = []
        for k in range(4):
            tails.append([tuple(turn @ Vector((0.13 * math.sin(k * 2) + 0.17 * math.sin(s * 5 + k) * min(1, s * 2),
                                               0.13 * math.cos(k * 2) + 0.1 * math.cos(s * 5 + k * 0.6) * min(1, s * 2), -half - rad * 0.96 - s * 1.7))) for s in np.linspace(0, 1, 40)])
        rods(tails, 0.022, hair, taper=0.4)
    balls(held, 0.17, gold, segments=40)
    # More particles lying on the sheet, clear of the bacteria
    loose = []
    for x, y in spread(120, ((-9, 9), (-4.2, 13)), 0.95):
        z = wave(x, y) + 0.24
        q = Vector((x, y, z))
        if all(abs((t.inverted() @ q).z) > h + 1.05 or math.hypot(*(t.inverted() @ q).xy) > 1.25 for _, t, h, _ in taken):
            loose.append((x, y, z))
    front = [Vector((-1.75, -1.95, 0.62)), Vector((1.75, -1.6, 0.6))]
    balls([q for q in loose if all((Vector(q) - f).length > 0.9 for f in front)], 0.21, gold, segments=40)
    # Two larger ones cut open: magnetite core, gold shell
    for f, turn in zip(front, (-14, 16)):
        cut = add(sphere, shell, segments=96, ring_count=64, radius=0.5, location=f)
        cut.rotation_euler.z = math.radians(turn)
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(cut.data)
        # Open the upper front octant
        gone = [g for g in bm.faces if (c := g.calc_center_median()).z > 0 and c.y < -abs(c.x)]
        bmesh.ops.delete(bm, geom=gone, context='FACES')
        bm.to_mesh(cut.data)
        bm.free()
        solid = cut.modifiers.new('wall', 'SOLIDIFY')
        solid.thickness, solid.offset = 0.1, -1
        add(sphere, core, segments=64, ring_count=32, radius=0.37, location=f)


# ---------------------------------------------------------------- 3. coatings

def coatings():
    """Steel, chelating primer, conductive polymer with graphene flakes, silver particles; each step set back."""
    shoot((0.6, -10, 7.4), (0, 0.25, 0.6), 47, focus=(0, 0.2, 1.1), blur=0.14)
    studio(800, 320, 500)
    steel = principled('steel', '#b9bfca', 0.42, 0.95)
    # Brushed finish: noise stretched along x
    nt = steel.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    noise, bp, mp = nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeBump'), nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (0.35, 26, 26)
    noise.inputs['Scale'].default_value = 3
    bp.inputs['Strength'].default_value = 0.6
    bp.inputs['Distance'].default_value = 0.05
    nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'], mp.inputs[0])
    nt.links.new(mp.outputs[0], noise.inputs['Vector'])
    nt.links.new(noise.outputs[0], bp.inputs['Height'])
    nt.links.new(bp.outputs[0], b.inputs['Normal'])

    primer = principled('primer', '#a8743a', 0.4, bump=(6, 0.3))
    polymer = principled('polymer', '#17345e', 0.26, bump=(2.5, 0.15))
    flakes = [principled('flake%d' % i, c, 0.3, 0.35) for i, c in enumerate(('#2c7fa3', '#3fa9c9', '#25607f'))]

    def slab(mat, front, z0, z1):
        """A layer whose front edge wanders a little, with a rounded rim."""
        xs = np.linspace(-14, 14, 240)
        ys = front + 0.1 * np.sin(xs * 0.9 + front) + 0.05 * np.sin(xs * 2.3)
        rim = [(0, z0)] + [(0.09 * (1 - math.cos(t)), z1 - 0.09 + 0.09 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 8)] + [(22, z1)]
        verts = [(x, y + dy, z) for dy, z in rim for x, y in zip(xs, ys)]
        n = len(xs)
        mesh('slab', verts, [(k * n + i, k * n + i + 1, (k + 1) * n + i + 1, (k + 1) * n + i) for k in range(len(rim) - 1) for i in range(n - 1)], mat, True)
        return lambda x: front + 0.1 * math.sin(x * 0.9 + front) + 0.05 * math.sin(x * 2.3)

    slab(steel, -12, -2, 0)
    slab(primer, -1.45, 0, 0.26)
    edge = slab(polymer, -0.6, 0.26, 1.2)
    # Flakes of reduced graphene oxide: hexagons lying in the polymer, seen in its cut face and on its terrace
    sets = [([], []) for _ in flakes]

    def hexagon(c, size, tilt, yaw):
        verts, faces = random.choice(sets)
        m = Matrix.Translation(c) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X')
        k = len(verts)
        for dz in (-0.014, 0.014):
            verts.extend(tuple(m @ Vector((size * math.cos(t * TAU / 6) * (1 + 0.15 * math.sin(t * 5)), size * math.sin(t * TAU / 6), dz))) for t in range(6))
        faces.append(tuple(range(k + 5, k - 1, -1)))
        faces.append(tuple(range(k + 6, k + 12)))
        faces.extend((k + t, k + (t + 1) % 6, k + 6 + (t + 1) % 6, k + 6 + t) for t in range(6))
    for x, u in spread(260, ((-8, 8), (0, 1)), 0.12):
        hexagon((x, edge(x) + 0.12, 0.36 + 0.72 * u), random.uniform(0.1, 0.27), random.uniform(-0.3, 0.3), random.uniform(0, TAU))
    for x, y in spread(170, ((-9, 9), (-0.35, 1.2)), 0.26):
        hexagon((x, y, 1.205), random.uniform(0.07, 0.24), random.uniform(-0.1, 0.1), random.uniform(0, TAU))
    for (verts, faces), mat in zip(sets, flakes):
        mesh('flakes', verts, faces, mat)
    # Silver particles, densest at the back
    p = spread(4200, ((-11, 11), (0.45, 13)), 0.2)
    keep = p[:, 1] > 0.75 + 0.35 * np.sin(p[:, 0] * 1.4) * np.cos(p[:, 0] * 0.6) + rng.uniform(-0.25, 0.25, len(p))
    p = p[keep]
    size = rng.uniform(0.085, 0.15, len(p))
    sized_balls(np.c_[p, 1.2 + size * 0.75], size, silver, segments=28)
    laser((0, 1.2, 1.3), color=VIOLET, wide=0.8, energy=6000)
    halo((0, 1.2, 1.35), '#a06bff', 1.0, 1.1)


# ---------------------------------------------------------------- 4. dendritic nanocapsules

def dendrimer():
    """A gold particle inside a shell of branching polymer; every fork doubles the ends."""
    shoot((0, -13, 2.2), (0, 0, 0), 56, focus=(0, -1.1, 0), blur=0.11)
    studio(900, 380, 1100)
    lamp('AREA', (1, -12, -3), (0, 0, 0), 420, '#ffe3b8', 7)
    mats = [principled('g%d' % i, c, 0.35) for i, c in enumerate(('#7a5cf0', '#5a7bff', '#3fa3f5', '#35c6e8'))]
    tip = principled('tip', '#58e6a8', 0.3, glow=0.12)
    levels, ends = [[] for _ in mats], []

    def grow(p, d, level, side):
        length = (0.95, 0.72, 0.55, 0.42)[level]
        q = p + d * length
        levels[level].append([tuple(p), tuple(p.lerp(q, 0.5) + side * 0.03), tuple(q)])
        if level == len(mats) - 1:
            ends.append(tuple(q))
            return
        turn = d.cross(side).normalized()
        if level % 2:
            turn = side
        for s in (-1, 1):
            nd = (d + turn * s * (0.42, 0.4, 0.4)[level]).normalized()
            # Lean back outward, so the shell stays round
            nd = (nd + q.normalized() * 0.25).normalized()
            grow(q, nd, level + 1, d.cross(turn).normalized())
    n = 34
    for i in range(n):
        z = 1 - 2 * (i + 0.5) / n
        a = i * math.pi * (3 - math.sqrt(5))
        d = Vector((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z))
        # Leave the side facing the viewer thinner, so the core can be seen
        if d.y < -0.8:
            continue
        grow(d * 0.92, d, 0, d.orthogonal().normalized())
    parts = [rods(l, r, m) for l, r, m in zip(levels, (0.07, 0.056, 0.045, 0.036), mats)]
    ball = add(sphere, gold, segments=128, ring_count=64, radius=1)
    dots = mesh('ends', ends, [], tip)
    one = add(sphere, tip, segments=20, ring_count=10, radius=0.085)
    one.parent = dots
    dots.instance_type, dots.show_instancer_for_render = 'VERTS', False
    # Neighbours out of focus; they fill the wide crops
    for at, size, yaw in (((-6.6, 4.5, 1.6), 1, 1), ((6.9, 5, -0.9), 1, 2), ((-5.4, -3.2, -2.9), 0.6, 3), ((4.6, -2.6, 2.6), 0.5, 4), ((0.8, 12, 5.5), 1, 5),
                          ((-14, 13, -1), 1, 1.5), ((14, 14, 2.5), 1, 2.5), ((2.5, 11, -5.8), 1, 3.5)):
        root = link('copy', None)
        root.location, root.scale, root.rotation_euler = at, (size,) * 3, (yaw, yaw * 2, yaw)
        for o in parts + [ball, dots]:
            c = o.copy()
            scene.collection.objects.link(c)
            c.parent = root
            if o is dots:
                k = one.copy()
                scene.collection.objects.link(k)
                k.parent = c


# ---------------------------------------------------------------- 5. inverted pyramids

def nanoarray():
    """A film of inverted-pyramid pits coated with silver islands; the laser is trapped in one pit."""
    shoot((0.5, -6.6, 9.0), (0.05, 0.1, -0.3), 46, focus=(0, -0.1, -0.4), blur=0.2)
    # Light from one side only, so the four faces of a pit get four different tones
    lamp('AREA', (-9, -3, 7), (0, 0, 0), 1500, '#fff1d8', 3)
    lamp('AREA', (3, 12, 8), (0, 2, 0), 260, '#4c7dff', 8)
    bg.inputs['Strength'].default_value = 0.35
    pitch, half = 1.9, 0.84
    depth = half * math.tan(math.radians(54.7))
    # One cell: a flat frame around four sloping faces, with islands grown on all of them
    c, h = pitch / 2, half
    verts = [(-c, -c, 0), (c, -c, 0), (c, c, 0), (-c, c, 0), (-h, -h, 0), (h, -h, 0), (h, h, 0), (-h, h, 0), (0, 0, -depth)]
    faces = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)]
    film = principled('film', '#566aa0', 0.5, 0.25)
    base = mesh('cell', verts, faces, film)
    down = lambda x, y: -max(0, (h - max(abs(x), abs(y))) / h) * depth
    cells = []
    for k in range(4):
        p = spread(520, ((-c, c), (-c, c)), 0.066)
        n = np.array([(0, 0, 1) if max(abs(x), abs(y)) >= h else (-math.copysign(0.816, x), 0, 0.578) if abs(x) > abs(y) else (0, -math.copysign(0.816, y), 0.578) for x, y in p])
        size = rng.uniform(0.01, 0.026, len(p))
        at = np.c_[p, [down(x, y) for x, y in p]] + n * size[:, None] * 0.35
        import bmesh
        bm = bmesh.new()
        for q, s in zip(at, size):
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=s, matrix=Matrix.Translation(q))
        me = bpy.data.meshes.new('islands')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(silver)
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        cells.append(me)
    bpy.data.objects.remove(base)
    film_mesh = bpy.data.meshes['cell']
    for j in range(-3, 9):
        for i in range(-7, 8):
            for data in (film_mesh, cells[(i * 7 + j * 3) % 4]):
                o = link('pit', data)
                o.location = (i * pitch, j * pitch, 0)
                o.rotation_euler.z = ((i + 2 * j) % 4) * math.pi / 2
    laser((0, 0, -0.75), wide=0.85, energy=3600)
    halo((0, 0, -0.55), '#5dffa0', 0.9, 0.6)
    lit = lamp('POINT', (0, 0, -0.45), (0, 0, -1), 14, '#4dff93', 0.1)
    lit.visible_glossy = False


# ---------------------------------------------------------------- 6. graphene on MXene

def sheets():
    """Graphene carrying gold islands above two Ti3C2 MXene layers with oxygen terminations."""
    shoot((-2.6, -10.8, 6.0), (0, 0.55, 0.25), 50, focus=(-0.1, -0.9, 1.1), blur=0.12)
    studio(850, 380, 1000)
    nm = 0.92  # scene units per nanometre
    wave = lambda x, y: 0.09 * np.sin(x * 0.75 + 0.4) + 0.08 * np.cos(y * 0.9 + x * 0.3)

    front = -2.1
    carbon = principled('graphene', '#57d3ef', 0.32)
    atoms, bonds = lattice(32, 40, 0.142 * nm * 1.7)
    cut = lambda q: q[1] > front - 0.02
    atoms = atoms[atoms[:, 1] > front - 0.02]
    top = 1.15
    balls(np.c_[atoms, top + wave(atoms[:, 0], atoms[:, 1])], 0.062, carbon, segments=14)
    rods([[(*p, top + wave(*p)), (*q, top + wave(*q))] for p, q in bonds if cut(p) and cut(q)], 0.03, carbon)

    # MXene: O-Ti-C-Ti-C-Ti-O, close-packed planes in ABC order, drawn at the same scale
    a = 0.307 * nm * 1.55
    planes = (('O', 0, 0.42), ('Ti', 1, 0.27), ('C', 2, 0.13), ('Ti', 0, 0.0), ('C', 1, -0.13), ('Ti', 2, -0.27), ('O', 0, -0.42))
    look = {'O': (0.1, principled('O', '#d8586c', 0.4)), 'Ti': (0.2, principled('Ti', '#9a7dff', 0.28, 0.35)), 'C': (0.12, principled('C', '#2b3350', 0.4))}
    for k, base in enumerate((-0.35, -1.75)):
        for el, shift, z in planes:
            pts = []
            for j in range(-4, 26):
                y = (j + shift / 3 * 1.0) * a * math.sqrt(3) / 2 + k * 0.12
                if y < front - 0.35 - k * 0.45:
                    continue
                for i in range(-24, 25):
                    x = (i + (j % 2) / 2 + shift / 2) * a
                    pts.append((x, y, base + z * 1.25 + 0.7 * wave(x * 0.9 + k, y)))
            balls(pts, look[el][0], look[el][1], segments=20)
    add(bpy.ops.mesh.primitive_plane_add, floor, size=60, location=(0, 12, -3))

    p = spread(46, ((-7.5, 7.5), (front + 0.3, 8)), 0.85)
    size = rng.uniform(0.17, 0.4, len(p))
    # A cluster of three in the middle, always in the picture
    p = np.vstack([p[np.hypot(p[:, 0], p[:, 1] + 0.9) > 1.25], [(-0.45, -0.75), (0.42, -1.1), (0.25, -0.2)]])
    size = np.r_[size[:len(p) - 3], 0.42, 0.3, 0.36]
    sized_balls(np.c_[p, top + wave(p[:, 0], p[:, 1]) + size * 0.7], size, gold, segments=64)


{'biochip': biochip, 'nanobio': nanobio, 'coatings': coatings, 'dendrimer': dendrimer, 'nanoarray': nanoarray, 'sheets': sheets}[KIND]()

# ---------------------------------------------------------------- render

r = scene.render
r.engine = 'CYCLES'
cy = scene.cycles
prefs = bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type = 'OPTIX'
    prefs.get_devices()
    cy.device = 'GPU'
except TypeError:
    cy.device = 'CPU'  # no graphics card: slower, same picture
k = float(opt('--scale', '1'))
r.resolution_x, r.resolution_y, r.resolution_percentage = int(1600 * k), int(1000 * k), 100
cy.samples = int(opt('--samples', '48'))
cy.use_denoising = True
cy.denoiser = 'OPENIMAGEDENOISE'
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.04
cy.max_bounces, cy.transparent_max_bounces = 6, 32
cy.sample_clamp_indirect = 4
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
r.image_settings.file_format = 'PNG'
r.filepath = os.path.join(OUT, KIND + '.png')
bpy.ops.render.render(write_still=True)
