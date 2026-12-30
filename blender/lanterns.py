"""Three stitched paper lanterns for the Bukahyeon walk. Blender 4.5 / bpy.
Shapes use walk-space metres, with the face looking along positive Z.
Run this file in Blender or with the bpy Python package to export both files.
"""
import bpy
from math import cos, sin, pi, tau
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
sys.path.insert(0,str(root))
from paper_mesh import oval,wire,star,finish,mesh,tint,ink,gold,red,rose,teal,white

def face(x,y,z,span):
    for side in [-1,1]:
        a=x+side*span
        oval(a,y,z,.083,.111,.058,ink)
        oval(a-.021,y+.038,z+.052,.026,.031,.014,'ffffff')
        oval(a+side*.151,y-.132,z-.063,.125,.068,.03,rose,.1*side)
    for side in [-1,1]:
        wire([(x,y-.111,z+.099),(x+.044*side,y-.147,z+.097),(x+.097*side,y-.112,z+.09)],.014,ink)

def tassel(y,code):
    oval(0,y,0,.257,.071,.248,'9b4c39')
    oval(0,y-.04,0,.207,.069,.203,gold)
    oval(0,y-.14,0,.08,.096,.08,teal)
    for i in range(9):
        x=(i-4)*.021
        wire([(x*.36,y-.224,0),(x,y-.396,.03),(x*1.2+.04,y-.526,.018)],.014,code if i%3 else gold)
    oval(0,y-.253,0,.078,.03,.078,gold)

def collar(y):
    oval(0,y,0,.235,.083,.22,'914137')
    oval(0,y+.04,0,.203,.068,.18,gold)
    wire([(.087*sin(tau*j/16),y+.123+.087*cos(tau*j/16),0) for j in range(17)],.026,ink)

# A rabbit hugging a five-point rice-paper star.
for side in [-1,1]:
    oval(side*.368,.787,-.039,.212,.551,.156,'ffdd9f',-.256*side,18,12)
    oval(side*.38,.819,.089,.124,.413,.051,'ff967e',-.256*side,16,10)
oval(0,-.082,0,.93,.792,.786,'ffe39f',0,48,20,16)
face(0,.002,.738,.301)
oval(0,-.071,.819,.059,.042,.036,'ba5449')
for d in [-1,1]:
    oval(.524*d,-.591,.45,.15,.201,.148,'fff3c8',-.58*d)
    oval(.316*d,-.791,.21,.182,.099,.149,'f5a669')
oval(0,-.516,.619,.39,.128,.158,'dc4458')
star(0,-.56,.775,.274,'ff8b33')
for j in range(5):
    a=j*tau/5
    oval(-.524+.102*sin(a),.544+.102*cos(a),.376,.075,.077,.053,'fa5968')
oval(-.524,.544,.416,.064,.064,.044,gold)
tassel(-.875,red);collar(.684);finish('Moonbunny',0)

# Fox ears have a double rim, rounded silhouette and inset coral lining.
for side in [-1,1]:
    for depth,scale,shade in [(-.07,1.06,'d74b31'),(.015,.86,'ff8e3c'),(.119,.56,'7b3244')]:
        edge=[(.22,.32),(.904,.28),(.901,.74),(.789,1.19),(.694,1.163),(.312,.775)]
        pts=[(side*(.625+(u-.625)*scale),.724+(v-.724)*scale,depth) for u,v in edge]
        pts.append((side*.632,.74,depth+.141))
        mesh(pts,[(6,i,(i+1)%6) for i in range(6)],[tint(shade,.95)]*6+[tint(shade,1.45)])
    oval(side*.735,.86,.219,.089,.221,.038,'f9bd82',-.24*side)
oval(0,-.032,0,1.044,.833,.79,'fa782a',0,48,20,16)
for side in [-1,1]:
    oval(side*.42,-.244,.458,.553,.348,.302,'ffe8bc',.282*side,20,12)
    oval(side*.354,.235,.745,.11,.04,.029,'fff1a8',-.31*side)
oval(0,-.217,.672,.303,.269,.18,'ffe6ae')
face(0,-.014,.757,.362)
oval(0,-.116,.86,.086,.063,.054,ink)
star(0,.367,.724,.151,'ffe596')
for side in [-1,1]:
    oval(side*.293,-.67,.408,.357,.12,.158,teal,.163*side)
oval(0,-.708,.536,.124,.118,.073,gold)
tassel(-.845,teal);collar(.78);finish('Maplefox',1)

# A sky whale with fan-shaped flukes and three curled jets.
oval(.93,.18,-.24,.548,.231,.299,'409ac7',.613,20,11)
oval(1.179,.695,-.228,.155,.365,.142,'68ddd9',.355,18,10)
oval(1.49,.5,-.241,.164,.357,.159,'4199d1',-1.108,18,10)
oval(-.144,.005,0,1.156,.809,.76,'42b6df',0,48,20,16)
oval(-.182,-.34,.218,1.014,.481,.592,'ffe9bc',0,32,13)
for side in [-1,1]:oval(-.16+.867*side,-.293,.442,.416,.16,.157,'418cbb',-.687*side,18,9)
face(-.205,-.03,.822,.342)
for i in range(3):star(.33+.134*i,.268+.086*(i%2),.635-.067*i,.084 if i!=1 else .128,'fae58a')
for d in [-1,1]:
    wire([(-.181+d*.36*(1-cos(i*pi/22)),.73+.419*sin(i*pi/18),-.04) for i in range(14)],.049,'8ae4ef')
    oval(-.182+d*.477,1.014,-.04,.103,.131,.1,'9deff2')
oval(-.181,1.286,-.04,.087,.131,.072,'b5f9ed')
tassel(-.806,'4ea9cf');collar(.746);finish('Cloudwhale',2)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'lanterns.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent/'site/dist/assets/lanterns.glb'),
    export_format='GLB',export_yup=True,export_normals=False,export_animations=False,export_texcoords=False,export_tangents=False)
