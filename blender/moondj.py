"""Sinchon record shop window. Run with Blender 4.5 or Python with bpy."""
import bpy
from pathlib import Path
from math import cos, sin, pi
import sys

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root))
from paper_mesh import oval, wire, star, finish, gold, ink, white

# The bent ear sits in front of the headband. The two paws are exported
# separately so they can move with the turntable without stretching the face.
milk, peach, plum, aqua = 'fff3d7', 'ffa197', '393052', '62eddf'
oval(0, -.63, -.02, .635, .52, .433, '2aa69f', n=23, rings=11)
for d in (-1, 1):
    oval(.45*d, .96, -.052, .245, .728, .21, milk, -.167*d, 19, 14)
    oval(.45*d, .96, .046, .149, .604, .149, peach, -.167*d, 17, 13)
oval(.612, 1.38, .158, .233, .348, .217, milk, .615, 18, 12)
oval(0, 0, 0, .875, .774, .701, milk, n=32, rings=20)
for d in (-1, 1):
    oval(d*.396, -.172, .11, .496, .454, .485, milk, .115*d, 18, 11)
    oval(d*.289, .035, .659, .078, .119, .064, ink)
    oval(d*.289-.018, .066, .718, .026, .034, .016, 'ffffff')
    oval(d*.47, -.152, .607, .141, .075, .032, 'ff8d84', -.071*d)
    wire([(0,-.133,.716),(.059*d,-.191,.717),(.112*d,-.179,.704),(.137*d,-.147,.695)],.018,ink)
    oval(.855*d, -.017, .016, .202, .368, .399, plum)
    oval(.964*d, -.008, .169, .179, .312, .306, 'e8576b')
    oval(.987*d, .014, .341, .121, .183, .114, 'ff9774')
    star(d*.991, .019, .459, .1, 'fff689')
    oval(.161*d, -.705, .412, .179, .136, .091, 'ed575d', .331*d)
oval(0, -.684, .519, .093, .094, .065, gold)
oval(0, -.113, .705, .075, .045, .035, ink)
for r, color in [(.091,plum),(.035,aqua)]:
    wire([(.956*cos(pi*j/34), .902*sin(pi*j/34)+.047,.153+(r<.06)*.083) for j in range(35)],r,color,9)
star(-.568, .605, .428, .217, gold)
finish('Dallae',1)
oval(0,0,0,.216,.182,.187,milk,n=16,rings=10)
for j in (-1,0,1):
    oval(j*.097,-.036,.137,.065,.091,.047,milk)
finish('Paw',2)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'moondj.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent/'site/dist/assets/moondj.glb'),
    export_format='GLB',export_yup=True,export_normals=False,export_animations=False,
    export_texcoords=False,export_tangents=False)
