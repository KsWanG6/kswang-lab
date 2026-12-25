"""
Pictures of the molecularly imprinted electrode and the beetle-wing SERS substrate, rendered with
Blender (Cycles).

  blender -b --factory-startup --python scripts/blender/surfaces.py -- OUT_DIR SCENE [--scale 0.4] [--samples 80]
  python scripts/blender/surfaces.py -- OUT_DIR SCENE        (with "pip install bpy", no Blender needed)

  mip      targets (cyan and yellow) fit the cavities of the imprinted film, other molecules (red) do
           not; MXene sheets lie under the film
  beetle   flexible PDMS sheet with the wing's bumps, silver nano-islands and water drops that roll off
           (silver as in Polymers 2023, 15, 191)

Schematic only: shapes are symbols, not chemical structures, and sizes are not to scale.
"""
import math
import os
import random
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, KIND = os.path.abspath(argv[0]), argv[1]
opt = lambda name, default: argv[argv.index(name) + 1] if name in argv else default
SCALE, SAMPLES = float(opt('--scale', 1)), int(opt('--samples', 80))

def reset(sky=(0.004,0.010,0.035)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=SAMPLES; s.cycles.use_denoising=True; s.cycles.max_bounces=8
    s.render.resolution_x=round(1600*SCALE); s.render.resolution_y=round(1000*SCALE); s.render.image_settings.file_format='PNG'; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; n=wd.node_tree.nodes['Background']; n.inputs[0].default_value=(*sky,1); n.inputs[1].default_value=1
    return s
def mat(name,col,metal=0,rough=.35,emit=0,trans=0,ior=1.45,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; i=b.inputs
    i['Base Color'].default_value=(*col,1); i['Metallic'].default_value=metal; i['Roughness'].default_value=rough; i['IOR'].default_value=ior
    i['Transmission Weight'].default_value=trans; i['Coat Weight'].default_value=coat
    if emit: i['Emission Color'].default_value=(*col,1); i['Emission Strength'].default_value=emit
    return m
def area(loc,rot,size,power,col):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=rot; bpy.context.collection.objects.link(o); return o
def look(o,t):
    o.rotation_euler=(Vector(t)-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
def cam(loc,target,lens,fstop=None,focus=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); o.location=loc; look(o,target); c.lens=lens; bpy.context.collection.objects.link(o); bpy.context.scene.camera=o
    if fstop: 
            c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
def smooth(o):
    for p in o.data.polygons: p.use_smooth=True
def ball(r,m,seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=seg,ring_count=seg//2); o=bpy.context.object; smooth(o); o.data.materials.append(m); return o
def inst(src,loc,rot=(0,0,0),scale=1):
    o=bpy.data.objects.new('i',src.data); o.location=loc; o.rotation_euler=rot; o.scale=(scale,)*3; bpy.context.collection.objects.link(o); return o


def mip():
    reset(); random.seed(4)
    teal=mat('film',(.008,.12,.15),rough=.5,coat=.12); cy=mat('t',(.01,.42,.72),rough=.2,emit=.22,coat=.6); cy2=mat('t2',(.95,.55,.04),rough=.2,emit=.1,coat=.6); org=mat('o',(.75,.05,.10),rough=.25,emit=.06,coat=.5)
    vio=mat('v',(.20,.10,.75),rough=.25,coat=.5); mag=mat('m',(.55,.05,.12),rough=.3); 
    # Target: a six-ring with a two-ball tail (the shape is what matters)
    P=[(math.cos(a)*.42,math.sin(a)*.42,0,.27) for a in [k*math.pi/3 for k in range(6)]]; T=[(.92,0,0,.25),(1.34,0,0,.30)]
    def group(parts,m,grow=0):
        obs=[]
        for x,y,z,r in parts:
            o=ball(r+grow,m,28); o.location=(x,y,z); obs.append(o)
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply(location=True); return o
    ring=group(P,cy); tail=group(T,cy2)
    def target(loc,rot): inst(ring,loc,rot); inst(tail,loc,rot)
    W,Dp=13,11; nx,ny=7,5
    bpy.ops.mesh.primitive_cube_add(size=1); film=bpy.context.object; film.scale=(W*2,Dp*2,.9); film.location=(0,4,-.45); bpy.ops.object.transform_apply(scale=True,location=True); film.data.materials.append(teal)
    cuts=[];slots=[]
    for i in range(nx):
        for j in range(ny):
            x=(i-(nx-1)/2)*3.6+(j%2)*1.8-.6; y=j*2.7-5.3; r=random.uniform(-.5,.5)+(math.pi if (i+j)%2 else 0)
            slots.append((x,y,r)); g=group(P+T,teal,.11); g.location=(x,y,-.06); g.rotation_euler=(0,0,r); cuts.append(g)
    bpy.ops.object.select_all(action='DESELECT'); [c.select_set(True) for c in cuts]; bpy.context.view_layer.objects.active=cuts[0]; bpy.ops.object.join(); cut=bpy.context.object
    b=film.modifiers.new('b','BOOLEAN'); b.operation='DIFFERENCE'; b.solver='EXACT'; b.use_self=True; b.object=cut; bpy.context.view_layer.objects.active=film; bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(cut)
    full=[k for k in range(len(slots)) if random.random()<.45]
    for k in full: x,y,r=slots[k]; target((x,y,-.05),(0,0,r))
    # Floating targets coming down, and molecules of another shape that find no place
    for loc,rot in [((-3.3,-2.2,1.9),(.5,.4,.6)),((2.2,-.6,2.5),(-.6,.3,2.4)),((-.6,3.6,2.3),(.4,-.5,4)),((6.6,2.6,2.4),(.5,.2,1)),((-7.8,3.4,2.2),(.3,.4,5.2))]: target(loc,rot)
    odd=group([(0,0,0,.42),(.62,0,.1,.3),(-.36,.52,0,.3),(-.36,-.52,0,.3),(0,0,.62,.3)],org)
    for loc,rot in [((.7,-3.5,1.25),(.3,.5,1)),((-6.2,-.6,1.7),(1,.2,2)),((5.3,-2.3,1.6),(.1,.9,3)),((3.6,4.8,2.1),(.7,.4,1)),((-3.6,6.4,2.0),(.2,.4,2))]: inst(odd,loc,rot)
    # MXene: stacked two-dimensional sheets under the film, seen on the cut front face
    a=ball(.23,vio,20); c=ball(.17,mag,16); a.location=c.location=(0,0,-90)
    for L in range(4):
        z=-1.3-L*.85
        for i in range(-34,35):
            for j in range(3): inst(a,(i*.42+(j%2)*.21,-6.85+j*.36,z)); 
            inst(c,(i*.42+.21,-6.9,z+.27)); inst(c,(i*.42+.21,-6.9,z-.27))
    for o in (ring,tail,odd): o.location=(0,0,-90)
    area((-7,-9,12),(0,0,0),6,1100,(.75,.9,1)); area((9,-2,9),(0,0,0),5,600,(.35,.6,1)); area((0,14,7),(0,0,0),9,700,(.15,.95,.8)); area((0,-16,1),(0,0,0),6,520,(.8,.7,1))
    for o in bpy.data.objects:
        if o.type=='LIGHT': look(o,(0,0,0))
    cam((-2.6,-16.5,6.4),(-.2,-1.9,-1.25),43,1.2,(-.6,-2.6,.6))


def beetle():
    reset((.006,.016,.045)); random.seed(7)
    # A flexible sheet carrying the wing's pattern: rounded bumps in a honeycomb, with metal islands on them
    base=mat('sheet',(.02,.20,.24),metal=.35,rough=.32,coat=.7); bump=mat('bump',(.02,.34,.32),metal=.55,rough=.24,coat=.8); silver=mat('silver',(.93,.95,.98),metal=1,rough=.16)
    water=mat('water',(.80,.95,1),rough=.0,trans=1,ior=1.33)
    def Z(x,y): return 1.5*math.cos((x+1)*.24)-1.5+.25*math.sin(y*.3)
    def N(x,y):
        e=.01; return Vector((-(Z(x+e,y)-Z(x-e,y))/(2*e),-(Z(x,y+e)-Z(x,y-e))/(2*e),1)).normalized()
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=160,y_subdivisions=120,size=1); g=bpy.context.object; g.scale=(22,24,1); g.location=(0,3,0); bpy.ops.object.transform_apply(location=True,scale=True)
    for v in g.data.vertices: v.co.z=Z(v.co.x,v.co.y)
    smooth(g); g.data.materials.append(base); m=g.modifiers.new('s','SOLIDIFY'); m.thickness=.35; m.offset=-1
    b=ball(.42,bump,28); n=ball(.058,silver,10); b.location=n.location=(0,0,-90)
    pitch=.98
    for j in range(-10,17):
        for i in range(-12,13):
            x=i*pitch+(j%2)*pitch/2; y=j*pitch*.866
            if abs(x)>10.6: continue
            nn=N(x,y); p=Vector((x,y,Z(x,y))); r=nn.to_track_quat('Z','Y').to_euler(); o=inst(b,p-nn*.10,r); o.scale=(1,1,.86)
            near=y<5
            for k in range(26 if near else 10):
                th=math.acos(random.uniform(.25,1)); ph=random.uniform(0,6.283); d=Vector((math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),math.cos(th)*.86))
                d.rotate(r); inst(n,p-nn*.10+d*.425,(0,0,0),random.uniform(.7,1.35))
    for x,y,r in [(-2.7,-1.2,1.55),(2.6,.9,1.15),(5.6,-2.7,.75),(-6.2,3.4,1.2),(.7,-4.2,.55),(1.2,5.6,1.3)]:
        d=ball(r,water,64); nn=N(x,y); d.location=Vector((x,y,Z(x,y)))+nn*(r*.93+.24); d.scale=(1,1,.95)
    area((-8,-6,12),(0,0,0),5,1500,(.85,.95,1)); area((9,4,9),(0,0,0),6,1300,(.3,.65,1)); area((-2,16,8),(0,0,0),9,2000,(.2,1,.75)); area((3,-15,5),(0,0,0),4,350,(1,.8,.6))
    for o in bpy.data.objects:
        if o.type=='LIGHT': look(o,(0,0,0))
    cam((1.5,-13.5,7.2),(-.2,.6,-.2),42,1.4,(-1.5,-1.8,.8))


{'mip': mip, 'beetle': beetle}[KIND]()
bpy.context.scene.render.filepath = os.path.join(OUT, KIND + '.png')
bpy.ops.render.render(write_still=True)
