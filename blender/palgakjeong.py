"""An octagonal summit pavilion. Build with Blender 4.5 or its bpy module.
The radial section and pigments are drawn at game scale for the Seoul walk.
"""
import bpy
from math import pi, cos, sin, tan
from pathlib import Path
from mathutils import Vector

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
paint = bpy.data.materials.new('단청과 청기와')
paint.use_nodes = True
nodes = paint.node_tree.nodes
color = nodes.new('ShaderNodeVertexColor')
color.layer_name = 'Paint'
paint.node_tree.links.new(color.outputs['Color'], nodes.get('Principled BSDF').inputs['Base Color'])

vertices, faces, pigments = [], [], []
def part(points, polygons, shade):
    start = len(vertices)
    vertices.extend(points)
    faces.extend(tuple(start+i for i in p) for p in polygons)
    pigments.extend([shade]*len(polygons))

def finish(label):
    mesh = bpy.data.meshes.new(label)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(paint)
    tones = mesh.color_attributes.new(name='Paint', type='BYTE_COLOR', domain='CORNER')
    rgb = {h: tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
           for h in set(pigments)}
    tones.data.foreach_set('color',[v for h,p in zip(pigments,faces) for _ in p for v in rgb[h]])
    mesh.update()
    scene.collection.objects.link(bpy.data.objects.new(label, mesh))
    vertices.clear()
    faces.clear()
    pigments.clear()

def post(a, b, radius, shade, n=8, top=None):
    axis = (Vector(b)-Vector(a)).normalized()
    s = axis.cross(Vector((0,0,1) if abs(axis.z) < .95 else (1,0,0))).normalized()
    t = axis.cross(s)
    circle = [s*cos(i*2*pi/n)+t*sin(i*2*pi/n) for i in range(n)]
    pts = [Vector(p)+r*v for p,r in [(a,radius),(b,radius if top is None else top)] for v in circle]
    quads = [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    part(pts, quads+[tuple(reversed(range(n))), tuple(range(n,2*n))], shade)

def plate(z, h, r, shade, tip=None):
    post((0,0,z),(0,0,z+h),r,shade,8,tip)

def pt(a,u,d,h):
    return (d*cos(a)-u*sin(a),d*sin(a)+u*cos(a),h)

def beam(a,u,d,h,w,b,t,shade):
    pts=[pt(a,u+i*w*.5,d+j*b*.5,h+k*t*.5) for k in [-1,1] for i,j in [(-1,-1),(-1,1),(1,1),(1,-1)]]
    part(pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],shade)

granite, teal, jade, vermilion = 'dbc6ae','1d5353','4b9e83','b83927'
gold, cream, wine = 'f1ae57','f8e2b6','672331'
plate(0,.14,2.99,'afa29a')
plate(.14,.16,2.88,granite)
plate(.30,.16,2.69,wine)
plate(.46,.09,2.75,'cc8050')
for j in range(8):
    a = j*pi/4
    P = lambda h: pt(a,0,2.28,h)
    for z,h,r,c in [(.54,.22,.235,granite),(.76,2.35,.164,vermilion),(3.11,.096,.202,gold),
                    (3.2,.114,.215,teal),(3.31,.19,.226,jade)]:
        post(P(z),P(z+h),r,c,12)
    a += pi/8
    if j%2:
        for h in [.68,1.12]:
            beam(a,0,2.12,h,1.69,.11,.095,'a02a26')
        for m in range(-4,5):
            beam(a,m*.157,2.12,.9,.052,.078,.38,'b14627')
        beam(a,0,2.12,1.18,1.62,.159,.05,gold)
finish('01 | 주춧돌, 마루와 난간')
for j in range(8):
    a = (j+.5)*pi/4
    for h,t,d,c in [(3.04,.14,2.11,teal),(3.14,.06,2.12,gold),(3.29,.24,2.13,vermilion),
                    (3.44,.07,2.17,cream),(3.58,.23,2.21,teal),(3.74,.09,2.24,jade)]:
        beam(a,0,d,h,1.98,.27,t,c)
    for m in range(-3,4):
        u=m*.26
        for d,r,c in [(2.27,.118,wine),(2.29,.093,jade),(2.305,.06,gold),(2.32,.03,vermilion)]:
            post(pt(a,u,d,3.29),pt(a,u,d+.015,3.29),r,c)
    for m in [-1,0,1]:
        for i,c in enumerate([jade,vermilion,teal,gold]):
            beam(a,m*.836,2.28+i*.091,3.494+i*.1,.218+i*.057,.47+i*.18,.106,c)
    for i in range(-6,7):
        u=i*.159
        h=3.83+.21*(i/6)**2
        post(pt(a,u*.56,1.83,3.716),pt(a,u,3.19,h),.075,jade,7)
        post(pt(a,u,3.19,h),pt(a,u,3.23,h),.065,cream,7)
plate(3.75,.05,2.59,'713735')
finish('02 | 단청, 꽃무늬와 공포')
for j in range(8):
    a=(j+.5)*pi/4
    def roof(u,t):
        r=3.32*(1-t)+.102*t
        return pt(a,r*tan(pi/8)*u,r,4.017+.228*u*u*(1-t)**3+.224*t+1.74*t*t)
    for i in range(-7,7):
        u=i/7
        for m in range(6):
            t,b=m/6,(m+1)/6
            corners=[roof(u,t),roof(u+1/7,t),roof(u+1/7,b),roof(u,b)]
            part(corners,[(0,1,2,3)],['37415b','35455b','404c60'][i%3])
            v=Vector(corners[0])
            w=Vector(corners[3])
            if i==-7:
                post(v+Vector((0,0,.063)),w+Vector((0,0,.063)),.109,'657489',7)
            else:
                post(v,w,.055-.043*t,'637588',5,.055-.043*b)
            if m==0:
                f=Vector(corners[1])
                down=Vector((0,0,.155))
                part([v,f,f-down,v-down],[(0,1,2,3)],'213548')
                post(v-down,f-down,.035,vermilion,5)
                post(v-down*.54,v-down*.54+Vector((.052*cos(a),.052*sin(a),0)),.071,'8c98a3',8)
    c=Vector(roof(-1,0))
    post(c,c+Vector((0,0,.317)),.144,'4a5c71',8,.058)
plate(5.94,.17,.382,'324760')
plate(6.11,.11,.322,gold)
plate(6.22,.34,.22,'425870',.087)
plate(6.56,.15,.105,gold,.026)
finish('03 | 여덟 추녀와 기와골')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'palgakjeong.blend'), compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent/'site/dist/assets/palgakjeong.glb'),
    export_format='GLB',export_yup=True,export_normals=False,export_animations=False,export_texcoords=False,export_tangents=False)
