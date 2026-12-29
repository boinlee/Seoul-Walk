"""Generate the Jamsil skyline landmark in Blender 4.5. Metres, Z up.

OSM way 914963586 supplies the extent, height and 123 levels. The taper,
split fins, upper walk and cladding are an original stylised interpretation.
"""
from pathlib import Path
from math import sin, cos, pi, copysign
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system = 'METRIC'
tau = pi * 2
verts, faces, tex = [], [], []

def quad(points, uv=None):
    first = len(verts)
    verts.extend(points)
    faces.append(tuple(range(first, first + 4)))
    tex.extend(uv or [(0,0), (1,0), (1,1), (0,1)])

def finish(name, rgb, smooth=False):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    uv = mesh.uv_layers.new(name='Cladding')
    for i, point in enumerate(tex):
        uv.data[i].uv = point
    for poly in mesh.polygons:
        poly.use_smooth = smooth
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mesh.materials.append(mat)
    verts.clear()
    faces.clear()
    tex.clear()

def section(a, z, inset=0):
    t = z/555
    exponent = .65 + .34*t
    radius = 39.55 - 8.3*t - 18.8*t*t + inset
    def signed(v): return copysign(abs(v)**exponent, v)
    x = radius * signed(cos(a))
    y = radius * signed(sin(a)) * .951
    return Vector((x*cos(.39)-y*sin(.39), x*sin(.39)+y*cos(.39), z))

def beam(a, b, radius, n=5):
    d = (b-a).normalized()
    u = d.orthogonal().normalized()
    v = d.cross(u)
    def ring(i): return radius * (u*cos(tau*i/n) + v*sin(tau*i/n))
    for i in range(n):
        p, q = ring(i), ring(i+1)
        quad([a+p, a+q, b+q, b+p])

def skin(a, b, z, h, inset=0):
    quad([section(a,z,inset), section(b,z,inset), section(b,h,inset), section(a,h,inset)],
         [(a/tau,z/500), (b/tau,z/500), (b/tau,h/500), (a/tau,h/500)])

# Keep the normals continuous over the wrap except for one rear seam.
n = 64
for i in range(n):
    a, b = tau*i/n, tau*(i+1)/n
    for j in range(25):
        skin(a,b,20*j,20*(j+1))
finish('Glass', (.21,.4,.57), True)

for i in range(n):
    a, b = tau*i/n, tau*(i+1)/n
    for z, h in [(4,6),(12,13),(82,84),(152,154),(239,241),(310,312),(388,390),(452,455),(486,488),(497,501)]:
        skin(a,b,z,h,.26)
# Two sweeps of silver mullions divide at the observation floors.
for q in range(4):
    for side in [-1,1]:
        def rib(z):
            a = q*pi/2 + side*(.022 + .073*(1-z/500)**2 + .074*(z/500)**8)
            return section(a,z,.43)
        for j in range(25):
            beam(rib(j*20),rib(j*20+20),.578)
finish('Silver',(.79,.8,.79))

# Two ventilated petals opening along the central axis. Leave a real gap
# through the structure instead of painting the slit on the glass.
for q in range(2):
    def crown(i,t,inset=.16):
        a = i*pi/28
        margin = .069+.298*t
        angle = q*pi+a*(1-2*margin/pi)+margin+.926
        return section(angle,500+t*(55-17*(sin(a)**1.67)),inset)
    for j in range(6):
        s,t = j/6,(j+1)/6
        for i in range(28):
            if i%4!=2:
                quad([crown(i,s),crown(i+1,s),crown(i+1,t),crown(i,t)])
            if i%4==0:
                beam(crown(i,s,.39),crown(i,t,.39),.275)
    for i in range(28):
        beam(crown(i,1),crown(i+1,1),.396)
        beam(crown(i,.31),crown(i+1,.31),.217)
    for i in (0,28):
        beam(crown(i,0),crown(i,1),.57)
for z in (501,516):
    beam(section(.926,z,-1),section(pi+.926,z,-1),1.15,8)
finish('Lantern',(.98,.77,.48))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'jamsil.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent/'site/dist/assets/jamsil.glb'),
    export_format='GLB',export_yup=True,export_animations=False,export_tangents=False)
