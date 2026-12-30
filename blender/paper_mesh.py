"""Blender primitives with baked colour for illuminated paper sculptures."""
import bpy
from math import sin,cos,pi,tau,exp
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
paint = bpy.data.materials.new('Hanji light')
paint.use_nodes = True
tree = paint.node_tree
attribute = tree.nodes.new('ShaderNodeVertexColor')
attribute.layer_name = 'Paper'
tree.links.new(attribute.outputs['Color'], tree.nodes.get('Principled BSDF').inputs['Base Color'])
vertices, faces, shades = [], [], []
ink,white,gold,red,rose='392437','fff2c0','ffbb44','bd3849','fa7974'
teal='187e88'

def tint(code,f=1):
    return tuple(min(1,(int(code[i:i+2],16)/255)**2.2*f) for i in (0,2,4))+(1,)

def mesh(points, polys, colors):
    start=len(vertices)
    vertices.extend([(x,-z,y) for x,y,z in points])
    faces.extend(tuple(start+j for j in p) for p in polys)
    shades.extend(colors)

def finish(name,index):
    geo=bpy.data.meshes.new(name)
    geo.from_pydata(vertices,[],faces)
    color=geo.color_attributes.new(name='Paper',type='BYTE_COLOR',domain='POINT')
    color.data.foreach_set('color',[v for c in shades for v in c])
    geo.materials.append(paint)
    geo.update()
    obj=bpy.data.objects.new(name,geo)
    scene.collection.objects.link(obj)
    obj.location.x=(index-1)*4.7
    print(name,len(vertices),'vertices',len(faces),'faces')
    vertices.clear();faces.clear();shades.clear()

def oval(x,y,z,w,h,d,code,tilt=0,n=12,rings=8,fold=0):
    # Backlit rice paper. The warm core fades to dyed indigo or vermilion
    # along the bamboo ribs. Bake the gradient once into the vertex colours.
    points=[];colors=[];polys=[]
    for j in range(rings+1):
        t=-pi/2+pi*j/rings
        for i in range(n):
            a=tau*i/n
            f=1-.018*(1+cos(a*fold)) if fold else 1
            u=cos(t)*sin(a)*f;v=sin(t);q=cos(t)*cos(a)*f
            points.append((x+w*u*cos(tilt)-h*v*sin(tilt),y+h*v*cos(tilt)+w*u*sin(tilt),z+d*q))
            value=.69+.37*q+.125*v-.085*u
            if fold:value+=.31*exp(-3.75*v*v)-.15*cos(a*fold)
            colors.append(tint(code,value))
            if j==rings:continue
            a=j*n+i;b=j*n+(i+1)%n
            if not j:polys.append((a,b+n,a+n))
            elif j==rings-1:polys.append((a,b,a+n))
            else:polys.append((a,b,b+n,a+n))
    mesh(points,polys,colors)

def wire(pts,r,code,n=6):
    verts=[];polys=[];colors=[]
    pts=list(map(Vector,pts))
    for j,v in enumerate(pts):
        axis=(pts[min(j+1,len(pts)-1)]-pts[max(0,j-1)]).normalized()
        a=axis.cross(Vector((0,0,1) if abs(axis.z)<.94 else (1,0,0))).normalized();b=axis.cross(a)
        for i in range(n):
            d=cos(tau*i/n)*a+sin(tau*i/n)*b
            verts.append(v+d*r);colors.append(tint(code,.9+.25*d.z))
            u=j*n+i;t=j*n+(i+1)%n
            if j+1<len(pts):polys.append((u,t,t+n,u+n))
    mesh(verts,polys,colors)

def star(x,y,z,r,code):
    edge=[]
    for i in range(10):
        v=r*(.46 if i%2 else 1);a=tau*i/10
        edge.append((x+v*sin(a),y+v*cos(a),z))
    mesh(edge+[(x,y,z+.32*r)],[(10,(j+1)%10,j) for j in range(10)],
         [tint(code,1 if i%2 else .96) for i in range(10)]+[tint('fff4a2')])
