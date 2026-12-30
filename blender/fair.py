"""Illuminated toss-game animals. Run with Blender 4.5 or Python + bpy."""
import bpy
import sys
from math import pi,cos,sin
from pathlib import Path

root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
from paper_mesh import star,wire,oval,finish,ink,white,gold,rose,red,teal

def cheeks(depth=0):
    for d in (-1,1):
        oval(d*.324,.041,.62+depth,.078,.103,.051,ink)
        oval(d*.324-.017,.067,.671+depth,.025,.034,.013,'ffffff')
        oval(d*.531,-.104,.534+depth,.125,.064,.043,rose,.09*d)

def bow(color):
    for d in (-1,1):
        oval(.172*d,-.664,.483,.185,.149,.124,color,.21*d)
        oval(.15*d,-.674,.582,.08,.052,.039,red)
    oval(0,-.663,.566,.119,.108,.124,color)
    star(0,-.655,.691,.091,'ffd863')

def beak():
    oval(0,-.176,.657,.188,.094,.182,'d44830',n=20)
    oval(0,-.114,.677,.214,.084,.179,'ff832b',n=20)
    for i in (-1,1):oval(i*.054,-.083,.83,.014,.011,.014,'88302a',n=7,rings=5)

# The duck's hat is cocked to one side, with a ribbon and an enamel badge.
oval(0,0,0,.906,.753,.675,'ffda3b',n=32,rings=18)
cheeks();beak();bow('da3756')
oval(-.19,.726,.008,.512,.207,.463,teal,.164,24,12)
oval(-.129,.683,.328,.44,.065,.269,'25466d',.164,24,10)
oval(-.228,.923,.014,.108,.073,.086,'245476')
star(-.274,.765,.478,.136,'ffc434')
finish('Duck',0)

oval(0,0,0,.889,.713,.662,'ff92a9',n=32,rings=18)
for d in (-1,1):
    oval(d*.583,.497,-.028,.266,.407,.189,'ff7993',-.361*d,16,11)
    oval(d*.606,.529,.068,.143,.273,.14,'ffcdaf',-.361*d,16,11)
    for j in (-1,1):wire([(d*.621,-.162+j*.059,.504),(d*.953,-.141+j*.137,.44)],.022,ink)
    oval(.117*d,-.145,.626,.166,.136,.068,white)
    wire([(0,-.128,.701),(.064*d,-.185,.705),(.131*d,-.142,.694)],.016,ink)
for i in (-1,0,1):oval(.175*i,.492,.467,.055,.122,.045,'cc4759',.173*i)
oval(0,-.101,.691,.074,.049,.037,ink)
cheeks();bow('32caaa')
finish('Kitten',1)

oval(0,0,0,.853,.821,.69,'246290',n=32,rings=18)
for d in (-1,1):
    oval(d*.254,-.093,.374,.441,.518,.328,'fff8d2',-.334*d,21,12)
    oval(d*.815,.08,.049,.163,.284,.209,'fd6d49')
    oval(d*.842,.088,.17,.116,.191,.141,'ffb451')
wire([(.796*cos(pi*j/24),.864*sin(pi*j/24)+.063,0) for j in range(25)],.059,'fd7141')
cheeks(.09);beak();bow('ff7c45')
finish('Penguin',2)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'fair.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent/'site/dist/assets/fair.glb'),
    export_format='GLB',export_yup=True,export_normals=False,export_animations=False,export_texcoords=False,export_tangents=False)
