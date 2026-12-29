"""Blender 4.3 rebuild: blender -b -t 4 -P hanok.py. Dimensions in metres."""
import bpy, math, random, os
from mathutils import Vector
from math import cos, sin, pi, sqrt
from pathlib import Path
base=Path(__file__).resolve().parent
out=base.parent/'site'/'dist'/'assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(315)
colors={}
def linear(c):
    if c not in colors:
        colors[c]=tuple(((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4])
    return colors[c]
def material(name,light):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes; l=m.node_tree.links
    bs=n.get('Principled BSDF');bs.inputs['Roughness'].default_value=.88
    vc=n.new('ShaderNodeVertexColor'); vc.layer_name='Paint'
    l.new(vc.outputs[0],bs.inputs['Base Color'])
    if light:
        l.new(vc.outputs[0],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=1.2
    return m
mats=[material('Mineral, timber and fired clay',False),material('Light through hanji',True)]
def init():
    global vertices,faces,paint,em
    vertices=[];faces=[];paint=[];em=[]
def face(v,c,e=0,sh=1):
    k=len(vertices)
    vertices.extend((p[0],-p[2],p[1]) for p in v)
    faces.append(tuple(range(k,k+len(v))))
    paint.extend([tuple(min(1,x*sh) for x in linear(c))+(1,)]*len(v));em.append(e)
def box(x,y,z,w,h,d,c,e=0):
    v=[(x+i*w/2,y+j*h/2,z+k*d/2) for k in [-1,1] for j in [-1,1] for i in [-1,1]]
    for ids,sh in [([4,5,7,6],1),([1,0,2,3],1),([0,4,6,2],.91),([5,1,3,7],.91),([2,6,7,3],1.04),([0,1,5,4],.73)]:
        face([v[i] for i in ids],c,e,sh)
def tube(a,b,r,c,n=8,r2=None):
    a,b=Vector(a),Vector(b);d=(b-a).normalized()
    t=d.orthogonal().normalized();u=d.cross(t)
    s=[t*cos(i*2*pi/n)+u*sin(i*2*pi/n) for i in range(n)]
    va=[a+k*r for k in s];vb=[b+k*(r if r2==None else r2) for k in s]
    for i in range(n):face([va[i-1],va[i],vb[i],vb[i-1]],c)
    face(vb,c);face(va[::-1],c)
def build(name,dx):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vertices,[],faces);mesh.update()
    vc=mesh.color_attributes.new(name='Paint',domain='POINT',type='BYTE_COLOR')
    vc.data.foreach_set('color',[x for a in paint for x in a])
    for mat in mats:mesh.materials.append(mat)
    mesh.polygons.foreach_set('material_index',em)
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob;ob.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_attributes=False)
    ob.location.x=dx
    ob.select_set(False)

wood='794330';walnut='512D29';dark='392431';edge='B16F47';milk='FFF0CC';slate='363E55';grey='858092'
def roof(simple):
    # Curved hip roof in courses. At the upper third the hips meet the gable.
    def ray(s,u,v,dy=0):
        return (u*(4.68-1.67*v),3.28+1.73*(v*.40+.60*v*v)+(.49-.27*v)*abs(u)**3.4+dy,s*(3.74*(1-v)))
    def tilefield(fn,n,rows):
        for j in range(rows):
            v=j/rows;w=(j+1)/rows
            for i in range(n):
                u=i*2/n-1;t=(i+1)*2/n-1;m=(t+u)/2
                c=random.choice(['44465B','3E4359','394057','414961','41485C'])
                face([fn(u,v),fn(t,v),fn(t,w),fn(u,w)],c)
                if simple:continue
                a=fn(u,v);b=fn(u,w)
                # Convex roof rib with a bright edge and a dark crevice
                for p,q,y,h,col in [(-.057,-.028,.003,.065,'566079'),(-.028,.028,.065,.075,'69708A'),(.028,.058,.075,.003,'2B344C')]:
                    def at(u,v,p,y):
                        x,f,z=fn(u,v);xx,_,zz=fn(u+.02,v)
                        mag=max(1e-8,math.hypot(xx-x,zz-z))
                        return (x+(xx-x)*p/mag,f+y,z+(zz-z)*p/mag)
                    face([at(u,v,p,y),at(u,v,q,h),at(u,w,q,h),at(u,w,p,y)],col)
                if j>0:face([fn(u,v,.007),fn(t,v,.007),fn(t,v+.009,.007),fn(u,v+.009,.007)],'2C3045')
        for i in range(n):
            u=i*2/n-1;t=(i+1)*2/n-1
            for off,thick,c in [(.012,.13,'292739'),(-.118,.08,'DDD2AB'),(-.198,.14,wood)]:
                face([fn(u,0,off),fn(t,0,off),fn(t,0,off-thick),fn(u,0,off-thick)],c)
            face([fn(u,0,-.33),fn(t,0,-.33),fn(t,.32,-.36),fn(u,.32,-.36)],walnut)
            if not simple:
                tube(fn(u,.018,-.326),fn(u,.268,-.326),.074,edge,6)
                tube(fn(u,.007,.012),fn(u,-.009,.012),.09,'353548',9)
                tube(fn(u,-.009,.012),fn(u,-.011,.012),.046,'9594A2',8)
    for s in [1,-1]:
        # main courses
        def fn(u,v,h=0):return ray(s,u*s,v,h)
        tilefield(fn,32 if not simple else 14,8 if not simple else 3)
        for q in [-1,1]:
            for j in range(8):
                a=ray(s,q,j/8,.082);b=ray(s,q,(j+1)/8,.082)
                tube(a,b,.126,'B7B4B3',7)
                tube(Vector(a)+Vector((0,.079,0)),Vector(b)+Vector((0,.079,0)),.10,slate,7)
        def hip(u,v,h=0):
            a=ray(-s*u,1,v,h)
            return(s*a[0],a[1]-.017,a[2])
        tilefield(hip,24 if not simple else 12,8 if not simple else 3)
    for j in range(20):
        def ridge(i,h):
            t=(i/10-1)
            return (3.24*t,5.16+.34*abs(t)**4+h,0)
        for dy,r,c in [(0,.197,'CFCBC2'),(.117,.135,'464A61')]:
            tube(ridge(j,dy),ridge(j+1,dy),r,c,8)
    for s in [-1,1]:
        tube((s*3.13,5.53,0),(s*3.36,5.85,0),.17,'363449',8,.075)
def hanok(kind):
    init();simple=kind=='village'
    box(0,.16,0,8.37,.32,5.58,'817985')
    box(0,1.82,0,8.16,2.98,5.45,random.choice(['E2C9A9','EDDABE','EBD1A9']))
    for s in [-1,1]:
        for j in range(4):
            box(4.083*s,1.76,-2.65+j*1.76,.165,3.05,.18,wood)
        for y,h,c in [(.48,.24,walnut),(.7,.085,edge),(2.68,.16,wood),(3.0,.26,walnut)]:
            box(4.105*s,y,0,.135,h,5.65,c)
        for i in range(5):
            x=(i-2)*2
            box(x,1.76,s*2.741,.24,3.07,.248,wood)
            box(x,.44,s*2.756,.298,.22,.31,'A99B91')
            for k in range(3):box(x,2.76+k*.152,s*2.836,.36+.15*k,.14,.36+.15*k, [walnut,edge,wood][k])
        for y,h,d,c in [(.49,.28,.21,walnut),(.73,.11,.22,edge),(2.58,.15,.13,walnut),(2.91,.17,.18,wood),(3.18,.22,.4,walnut)]:
            box(0,y,s*2.73,8.37,h,d,c)
    if simple:
        for s in [-1,1]:
            for i in range(4):
                x=i*2-3
                box(x,1.64,s*2.74,1.47,1.50,.07,'FFB46A',1)
                for j in range(5):box(x+(j-2)*.26,1.64,s*2.79,.047,1.56,.1,wood)
    else:
        shop=kind=='dabang'
        for i in range(4):
            x=i*2-3
            door=i==(1 if shop else 2)
            bot=.35 if door else .81
            h=2.53-bot;cy=bot+h/2
            box(x,cy,2.765,1.77,h,.09,walnut)
            for s in [-1,1]:
                cx=x+s*.407
                pane='FFB767' if shop else 'FFCF85'
                if shop and i in (2,3):pane='B9714B'
                box(cx,cy,2.822,.752,h-.116,.044,pane,1)
                if door:
                    box(cx,bot+.279,2.868,.779,.56,.079,wood)
                    for a in [-1,1]:box(cx+.159*a,bot+.28,2.915,.266,.436,.024,'63352B')
                for j in range(1,6 if not shop else 3):
                    p=cx-.38+j*.76/(6 if not shop else 3)
                    box(p,cy+(.26 if door else 0),2.868,.021 if not shop else .03,h-(.58 if door else .1),.04,wood)
                for j in ([1.02,1.165,1.78,2.23,2.36] if not shop else [2.098,2.32]):
                    box(cx,j,2.874,.791,.029,.04,wood)
                if door:
                    tube((x+s*.13,1.2,2.903),(x+s*.13,1.2,2.99),.056,'DBAA5B')
                    tube((x+s*.13,1.05,2.986),(x+s*.13,1.35,2.986),.023,'EDBE75')
            box(x,cy,2.869,.057,h,.092,walnut)
            if not door:
                box(x,.792,2.906,1.76,.084,.34,wood)
                for j in range(8):box(x-.748+j*.214,.534,2.859,.193,.38,.051,random.choice([wood,walnut,'87503C']))
            else:
                box(x,.13,3.026,2.24,.24,.81,'A39793')
                box(x,.304,2.947,2.04,.124,.56,'B3A19B')
                box(x,.358,2.91,1.84,.089,.41,edge)
            if shop and i>=2:
                for k in [0,1]:
                    y=1.009+k*.45
                    box(x,y,2.903,1.7,.062,.221,walnut)
                    for j in range(6):
                        a=x-.7+j*.262;h=random.uniform(.12,.29)
                        tube((a,y+.032,2.921),(a,y+.032+h,2.921),.082,random.choice(['566F68','F9D5A0','804B37','DA9749','DAE8D2']),8,.101)
                        tube((a,y+.032+h,2.921),(a,y+.056+h,2.921),.094,'613C2F',8)
        # thin plaster joints, rear windows and plinth
        for i in range(4):
            x=i*2-3
            box(x,1.72,-2.746,1.43,1.37,.08,'FCB15F',1)
            for j in range(7):box(x+(j-3)*.194,1.72,-2.82,.049,1.46,.076,wood)
            for j in range(3):box(x,1.72+(j-1)*.45,-2.815,1.6,.048,.08,walnut)
        for k in range(12):
            for s in [-1,1]:box((k-5.5)*.696,.177,s*2.792,.681,.269,.087,random.choice(['A39793','9F9291','A89B94']))
        for i in range(2):
            for s in [-1,1]:
                box(4.097*s,1.61,(i-.5)*1.77,.121,1.24,1.34,wood)
                box(4.169*s,1.61,(i-.5)*1.77,.053,1.125,1.228,'FFC575',1)
                for j in range(7):box(4.203*s,1.61,(i-.5)*1.77+(j-3)*.17,.06,1.15,.03,walnut)
    roof(simple);build(kind,{'dabang':-12,'hanok':0,'village':12}[kind])
for k in ['dabang','hanok','village']:hanok(k)
bpy.ops.wm.save_as_mainfile(filepath=str(base/'bukchon.blend'),compress=True)
