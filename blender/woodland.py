"""Four articulated woodland storybook animals for the Namsan walk.
Run with Blender 4.5 (--background --python) or the matching bpy module.
Coordinates in the drawing helpers match the game, with the face towards +Z.
"""
import bpy
from math import sin, cos, pi
from mathutils import Vector, Euler
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
root = Path(__file__).resolve().parent
scene = bpy.context.scene
paint = bpy.data.materials.new('Forest pigments')
paint.use_nodes = True
nodes = paint.node_tree.nodes
shader = nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value = .82
attr = nodes.new('ShaderNodeVertexColor')
attr.layer_name = 'Paint'
paint.node_tree.links.new(attr.outputs['Color'], shader.inputs['Base Color'])

def blender(p):
    x,y,z=p
    return Vector((x,-z,y))

def origin(name, point):
    global base, pivot
    base=bpy.data.objects.new(name, None)
    scene.collection.objects.link(base)
    base.location=blender(point)
    pivot=Vector((0,0,0))

def joint(name, point=(0,0,0)):
    global node, pivot, verts, polys, colors
    node=base.name+'_'+name
    pivot=Vector(point)
    verts,polys,colors=[],[],[]

def finish():
    mesh=bpy.data.meshes.new(node)
    mesh.from_pydata(verts,[],polys)
    mesh.materials.append(paint)
    pigment=mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='POINT')
    tables={c:[((int(c[j:j+2],16)/255+.055)/1.055)**2.4 for j in (0,2,4)]+[1] for c in set(colors)}
    pigment.data.foreach_set('color',[x for c in colors for x in tables[c]])
    mesh.polygons.foreach_set('use_smooth',[True]*len(polys))
    mesh.update()
    obj=bpy.data.objects.new(node,mesh)
    scene.collection.objects.link(obj)
    obj.parent=base
    obj.location=blender(pivot)

def shell(rows,c):
    start=len(verts)
    n=len(rows[0])
    for row in rows:
        for p in row:
            verts.append(blender(Vector(p)-pivot))
            colors.append(c)
    for k in range(len(rows)-1):
        for j in range(n):
            a,b=start+k*n+j,start+k*n+(j+1)%n
            polys.append((a,a+n,b+n,b))
    polys.extend([tuple(start+j for j in range(n)),tuple(start+n*len(rows)-1-j for j in range(n))])

def ball(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,n=14):
    rot=Euler((rx,ry,rz),'YXZ').to_matrix()
    rings=[]
    for i in range(n//2+1):
        a=pi*(i/(n//2)-.5)*.984
        rings.append([Vector((x,y,z))+rot@Vector((w*cos(a)*cos(b*2*pi/n),h*sin(a),d*cos(a)*sin(b*2*pi/n))) for b in range(n)])
    shell(rings,c)

def sweep(samples,c,n=10):
    """Tapered spline with a transported frame, for feathers, ears and tails."""
    path=[Vector(v[:3]) for v in samples]
    axis=Vector((0,0,1))
    rings=[]
    for j,(p,v) in enumerate(zip(path,samples)):
        tang=(path[min(j+1,len(path)-1)]-path[max(j-1,0)]).normalized()
        if abs(axis.dot(tang))>.96: axis=Vector((1,0,0))
        u=tang.cross(axis).normalized()
        axis=u.cross(tang).normalized()
        rings.append([p+v[3]*u*cos(i*2*pi/n)+v[-1]*axis*sin(i*2*pi/n) for i in range(n)])
    shell(rings,c)

eye='302035'
ivory='fff1d1'
gold='ffd166'
pink='fb9883'
chestnut='944425'
cinnamon='de7030'
def eyes(x,y,z,r):
    for s in [-1,1]:
        ball(s*x,y,z,r,r*1.16,r*.59,eye)
        ball(s*x-r*.29,y+r*.39,z+r*.51,r*.29,r*.294,r*.12,'fff9de',n=10)
        ball(s*x+r*.26,y-r*.42,z+r*.52,r*.136,r*.14,r*.074,ivory,n=8)

# Red squirrel with a swept plume, two cream cheeks and a striped acorn cap.
origin('squirrel',(-2,0,0))
joint('body')
ball(0,.46,0,.36,.46,.303,cinnamon,n=20)
ball(0,.444,.14,.295,.396,.222,ivory)
for s in [-1,1]:
    ball(s*.276,.278,.041,.17,.224,.252,chestnut)
    ball(s*.253,.093,.193,.15,.091,.217,cinnamon)
    for j in [-1,0,1]: ball(s*.253+j*.061,.082,.362,.042,.053,.05,'f59a50',n=8)
finish()
joint('tail',(-.23,.21,-.14))
plume=[(-.19,.23,-.17,.139),(-.43,.26,-.21,.25),(-.676,.38,-.23,.312),(-.796,.69,-.24,.353),(-.87,1.01,-.229,.367),(-.853,1.31,-.2,.322),(-.676,1.502,-.18,.218),(-.52,1.505,-.165,.106),(-.43,1.412,-.158,.01)]
sweep(plume,'b94c24',16)
sweep([(x-.09,y+.033,z+r*.783,r*.46) for x,y,z,r in plume],'f69d46',12)
finish()
joint('head',(0,.835,.034))
ball(0,1.043,.071,.435,.367,.375,cinnamon,n=22)
for s in [-1,1]:
    ball(s*.302,1.335,.013,.129,.218,.105,chestnut,rz=-s*.38)
    ball(s*.314,1.333,.079,.08,.146,.056,pink,rz=-s*.38)
    sweep([(s*.29,1.421,.029,.085),(s*.359,1.556,.036,.058),(s*.435,1.635,.04,.004)],chestnut)
    ball(s*.234,.924,.258,.199,.15,.157,ivory)
    ball(s*.278,.943,.392,.079,.038,.026,pink)
    ball(s*.091,.917,.403,.111,.111,.076,ivory)
eyes(.186,1.075,.405,.067)
ball(0,.973,.476,.057,.038,.035,eye)
ball(0,.836,.45,.038,.044,.016,'fffbfb')
finish()
joint('nut',(0,.504,.35))
ball(0,.526,.51,.147,.196,.143,'b96028')
ball(0,.669,.51,.175,.092,.164,'6e3829')
sweep([(0,.719,.51,.024),(.025,.786,.51,.019),(.072,.81,.525,.009)],chestnut)
for s in [-1,1]:
    ball(s*.206,.542,.348,.093,.189,.096,cinnamon,rx=-.7,rz=s*.625)
    ball(s*.132,.527,.552,.083,.094,.068,'ffb062')
finish()

# Mandarin duck with two orange sail feathers and a curved cap.
origin('duck',(0,0,0))
joint('body')
ball(0,.317,0,.384,.342,.668,'6a3045',n=22)
ball(0,.194,.026,.362,.213,.643,ivory,n=18)
ball(0,.395,-.37,.274,.166,.53,'234f57',rx=.29)
for s in [-1,1]:
    ball(s*.272,.373,-.124,.155,.236,.471,'bd583b',rx=.17)
    ball(s*.339,.446,-.16,.098,.173,.412,'235452',rx=.31)
    ball(s*.364,.432,-.229,.093,.105,.362,'489690',rx=.39)
    ball(s*.3,.65,-.361,.087,.366,.247,'f78a27',rx=-.49,rz=-s*.134)
    ball(s*.37,.67,-.38,.048,.292,.189,'ffc65b',rx=-.49,rz=-s*.131)
    for i in range(3):ball(s*.318,.334,.26-i*.063,.054,.147,.025,ivory if i!=1 else eye,rx=-.34)
finish()
joint('head',(0,.54,.344))
ball(0,.754,.343,.336,.335,.356,'994530',n=18)
ball(0,.931,.278,.315,.191,.432,'1e5a4c',rx=-.098)
for s in [-1,1]:
    ball(s*.22,.811,.419,.141,.149,.318,ivory,rx=.17,ry=-s*.11)
    ball(s*.217,.818,.487,.135,.084,.24,'763233',ry=-s*.12)
    ball(s*.233,.636,.453,.116,.165,.227,'ea7d27',ry=s*.16)
    for j in range(4):ball(s*(.175+.044*j),.661-j*.017,.605-.035*j,.029,.128,.053,'ffbe55',rx=.32,rz=-s*.145,n=10)
eyes(.186,.851,.677,.049)
ball(0,.737,.833,.137,.061,.216,'bd382e',rx=.11)
ball(0,.72,.953,.127,.042,.124,'ff7351')
ball(0,.706,1.052,.078,.031,.033,ivory)
finish()

# Fawn, including its paired legs, white spots, velvet ears and short tail.
origin('fawn',(2,0,0))
coat='c17540'
joint('body')
ball(0,.798,-.009,.329,.38,.629,coat,n=20)
ball(0,.703,.075,.297,.26,.553,'f5ce9a')
sweep([(0,.764,.354,.258),(0,1.008,.421,.226),(0,1.398,.481,.167)],coat,14)
ball(0,1.079,.557,.151,.325,.094,ivory,rx=.14)
for s in [-1,1]:
    for j in [0,1]:
        x=s*.194
        z=.365 if j else -.36
        sweep([(x,.783,z,.116),(x,.507,z,.093),(x,.361,z+(.051 if j else -.072),.069),(x,.116,z,.052)],coat)
        ball(x,.082,z+.018,.082,.085,.109,'522836')
    for j in range(11):
        z=-.46+.077*j
        y=.881+.093*sin(j*2.236)
        x=.329*max(.1,1-(z/.645)**2-((y-.798)/.388)**2)**.5
        ball(s*x,y,z,.031,.038,.045,ivory,n=8)
ball(0,.959,-.645,.112,.096,.184,ivory,rx=.49)
finish()
joint('head',(0,1.375,.447))
ball(0,1.525,.548,.325,.318,.326,coat,n=20)
for s in [-1,1]:
    ball(s*.356,1.746,.509,.132,.318,.095,coat,rz=-s*.972)
    ball(s*.38,1.76,.57,.084,.216,.056,'f0ad91',rz=-s*.977)
    ball(s*.205,1.507,.777,.087,.143,.071,'e39351')
    ball(s*.104,1.427,.828,.122,.1,.116,ivory)
    for j in range(3):ball(s*(.065+j*.037),1.708-j*.038,.812,.016,.023,.017,ivory,n=8)
eyes(.165,1.553,.831,.057)
ball(0,1.47,.94,.074,.05,.051,eye)
finish()

# A forest owl. The head turns as one piece with its feather mask.
origin('owl',(4,0,0))
joint('body')
ball(0,.566,0,.483,.548,.421,'734332',n=22)
ball(0,.535,.161,.41,.453,.325,'f6bc77',n=18)
for s in [-1,1]:
    ball(s*.427,.547,.073,.148,.421,.232,'603441',rz=s*.16)
    for j in range(3):
        ball(s*.481,.45+j*.142,.243,.082,.122,.052,'b46a44',rz=s*.142)
        ball(s*(.113+.081*j),.079,.193,.059,.075,.127,gold)
    for j in range(3):ball(s*.154,.309+j*.137,.45,.086,.028,.026,'8a4936',rz=s*.35)
finish()
joint('head',(0,.915,0))
ball(0,1.106,.014,.558,.417,.445,'824b38',n=20)
for s in [-1,1]:
    sweep([(s*.32,1.272,0,.187),(s*.437,1.443,.023,.133),(s*.585,1.614,.068,.01)],'693542')
    ball(s*.225,1.107,.317,.304,.302,.202,ivory,n=18)
    ball(s*.216,1.123,.468,.197,.202,.093,'b4622c')
    ball(s*.216,1.123,.488,.179,.185,.102,gold)
    ball(s*.269,.984,.477,.083,.031,.027,pink)
    ball(s*.207,1.345,.442,.23,.052,.051,'622e32',rz=s*.212)
sweep([(0,1.125,.551,.066),(0,1.053,.61,.08),(0,.932,.592,.008)],'f3962c')
eyes(.215,1.134,.569,.124)
finish()

bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'woodland.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent/'site/dist/assets/woodland.glb'),export_format='GLB',
    export_yup=True,export_normals=True,export_animations=False,export_texcoords=False,export_tangents=False)
