"""Build the two landmarks, and export each at its own ground-level origin.
Run with blender --background --factory-startup --python landmarks.py.
Units are metres, Blender Z up and front toward -Y, glTF Y up, front +Z.
The stone, doors, fretwork, dapo brackets and tiled roofs can be edited separately.
"""
import bpy, math, os, random, sys
from math import pi, sin, cos, sqrt, atan2
from mathutils import Vector
from pathlib import Path
from functools import lru_cache
R = random.Random(1885)
here=Path(__file__).resolve().parent
out=here.parent/'site'/'dist'/'assets'
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.samples=5
scene.world=bpy.data.worlds.new('Dusk • 서울')
scene.world.color=(.32,.40,.56)
def group(name):
    c=bpy.data.collections.new(name);scene.collection.children.link(c);return c
gate=group('광화문  •  Gwanghwamun')
tower=group('남산서울타워  •  N Seoul Tower')
collection=gate
@lru_cache(None)
def rgb(c):
    rgb=[int(c[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in rgb)+(1,)
def material(name,col='ffffff',emission=0,vertex=False):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=rgb(col)
    bs=m.node_tree.nodes.get('Principled BSDF'); bs.inputs['Roughness'].default_value=.82
    bs.inputs['Base Color'].default_value=rgb(col)
    if vertex:
        n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Paint';n.location=(-350,260)
        m.node_tree.links.new(n.outputs['Color'],bs.inputs['Base Color'])
    if emission:
        bs.inputs['Emission Color'].default_value=rgb(col)
        bs.inputs['Emission Strength'].default_value=emission
    m.use_backface_culling=True
    return m
paint=material('안료 • mineral pigment',vertex=True)
warm=material('레스토랑 • dining lights','ffcf83',1.6)
redlight=material('항공등 • beacon','ff4131',3.8)
white=material('관측등 • lookout lights','ffefd8',1.7)
goldleaf=material('금박 • gilded letters','ffdc80',.36)
V=[];F=[];C=[];SM=[]
def add(P,faces,col,sm=False):
    s=len(V);V.extend(P)
    for i,f in enumerate(faces):
        F.append(tuple(j+s for j in f));C.append(col[i] if isinstance(col,list) else col)
        SM.append(sm is True or isinstance(sm,int) and i<sm)
def finish(name,mat=paint,at=None):
    if not V:return
    m=bpy.data.meshes.new(name)
    m.from_pydata(V,[],F); m.materials.append(mat)
    if mat==paint:
        attr=m.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
        import array
        vals=array.array('f')
        for i,fc in enumerate(F): vals.extend(rgb(C[i])*len(fc))
        attr.data.foreach_set('color',vals)
    m.polygons.foreach_set('use_smooth',SM)
    m.update()
    obj=bpy.data.objects.new(name,m);collection.objects.link(obj)
    if at:obj.location=at
    print(' •',name,len(V),'vertices,',len(F),'faces')
    V.clear();F.clear();C.clear();SM.clear()
    return obj
def box(x,y,z,w,d,h,c,r=0):
    a=cos(r);b=sin(r)
    P=[(x+i*w*.5*a-j*d*.5*b,y+i*w*.5*b+j*d*.5*a,z+k*h*.5) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    add(P,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
def rod(a,b,r,c,n=8,r2=None,smooth=True,cap=True,phase=0):
    a=Vector(a);b=Vector(b);u=(b-a).normalized()
    s=u.cross(Vector((0,0,1)) if abs(u.z)<.95 else Vector((0,1,0))).normalized(); t=u.cross(s)
    P=[];Q=[]
    for i in range(n):
        s0=phase+i*pi*2/n
        v=s*cos(s0)+t*sin(s0)
        P.extend([a+v*r,b+v*(r if r2==None else r2)])
        j=i*2;k=(j+2)%(2*n);Q.append((j,k,k+1,j+1))
    if cap:Q.extend([tuple(range(2*n-2,-1,-2)),tuple(range(1,2*n,2))])
    add(P,Q,c,n if smooth else False)
def post(x,y,a,b,r,c,n=12,r2=None):rod((x,y,a),(x,y,b),r,c,n,r2)
def polyxz(points,y,d,c):
    # CCW on the front face (-Y), with the inside hidden.
    n=len(points)
    if sum(x*z2-z*x2 for (x,z),(x2,z2) in zip(points,points[1:]+points[:1]))<0:points=list(reversed(points))
    P=[(x,y+j*d*.5,z) for j in [-1,1] for x,z in points]
    add(P,[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],c)
def tile(points,c,flip=False):
    if flip:points=list(reversed(points))
    add(points,[tuple(range(len(points)))],c)
def disc(x,y,z,r,c,n=8,sg=-1):
    tile([(x+r*cos(2*pi*i/n),y,z+r*sin(2*pi*i/n)) for i in range(n)],c,sg>0)
def rect(x,y,z,w,h,c,s=-1):
    tile([(x-w*.5,y,z-h*.5),(x+w*.5,y,z-h*.5),(x+w*.5,y,z+h*.5),(x-w*.5,y,z+h*.5)],c,s>0)
def flower(x,y,z,r,s):
    # Chrysanthemum ornament, layered against the timber.
    disc(x,y,z,r,'193d42',10,s)
    for i in range(6):
        a=i*pi/3
        def pos(v,t):return (x+r*v*cos(t),y+s*.005,z+r*v*sin(t))
        tile([pos(.08,a),pos(.63,a-.48),pos(.92,a),pos(.63,a+.48)],'efa843' if i%2 else 'f5c488',s>0)
    disc(x,y+s*.012,z,r*.39,'e05c35',7,s)
    disc(x,y+s*.017,z,r*.19,'ffe6ab',6,s)
# Pigments include raised highlights and darker recesses, so the decorative
# lines read all the way across the square at phone resolution.
red='a53327'; brick='cc4434';deep='5c292b';ochre='ebad4d';whitewash='f2ddb5'
pink='f68c71'; pine='224943'; teal='278577';mint='6eb694';night='1a313b';indigo='254266'
slate=['344258','2b3951','3c495e','384e62','303f56'];edge='637181';lt='8c97a0'
stones=['d3c6af','cabeae','e4d8c2','dacbb4','d7c7b7','e6d6c3','d3c9bd','cbbdad','decebd']
# Eleven courses of pale granite. Each voussoir is a separate wedge.
archR=2.25; spring=2.36; crown=spring+archR; archTop=5.56
def stone(x1,x2,z1,z2,c):
    if x2-x1<.028:return
    b=min(.035,(x2-x1)*.20)
    depth=6+R.uniform(.004,.045)
    polyxz([(x1+b,z1),(x2-b,z1),(x2,z1+b),(x2,z2-b),(x2-b,z2),(x1+b,z2),(x1,z2-b),(x1,z1+b)],0,depth,c)
def courses(a,b,z1,z2):
    x=a;w=b-a;count=max(1,round(w/R.uniform(1.14,1.58)))
    pts=[a]+[a+w*i/count+R.uniform(-.21,.21) for i in range(1,count)]+[b]
    for x,y in zip(pts,pts[1:]):
        stone(x+.011,y-.011,z1+.01,z2-.01,R.choice(stones))
for a,b in [(-14,-10.25),(-5.75,-2.25),(2.25,5.75),(10.25,14)]:
    box((a+b)*.5,0,archTop*.5,b-a-.001,5.98,archTop,'877970')
    for j in range(5):courses(a,b,j*spring/5,(j+1)*spring/5)
    for j in range(6):courses(a,b,spring+j*.47,spring+(j+1)*.47)
    box((a+b)/2,0,.11,b-a+.09,6.16,.22,'c1b2a2')
    box((a+b)/2,0,spring-.07,b-a+.11,6.13,.14,'d2c3ae')
for x in [-8,0,8]:
    def point(a,r):return (x+r*cos(a),spring+r*sin(a))
    pts=[point(pi*i/20,archR) for i in range(21)]+[(x-archR,archTop),(x+archR,archTop)]
    polyxz(pts,0,5.985,'877970')
    for j in range(6):
        z1=spring+j*.47;z2=z1+.47
        # Spandrels follow the cut line under the protruding arch stones.
        for s in (-1,1):
            a=sqrt(max(0,archR**2-(z1-spring)**2)); b=sqrt(max(0,archR**2-(z2-spring)**2))
            if archR-a<.004 and archR-b<.014:continue
            polyxz([(x+s*a,z1+.009),(x+s*archR,z1+.009),(x+s*archR,z2-.009),(x+s*b,z2-.009)],0,6.02,R.choice(stones))
    for j in range(17):
        a=pi*j/17+.003;b=pi*(j+1)/17-.003
        outer=2.73+(.12 if j==8 else 0)
        polyxz([point(a,2.25),point(a,outer),point(b,outer),point(b,2.25)],0,6.24 if j==8 else 6.16,R.choice(['e8dcc6','e7d5ba','d3c4ad','d8ccb9','dfceb8']))
        for sg in [-1,1]:
            polyxz([point(a,2.245),point(a,2.31),point(b,2.31),point(b,2.245)],3.085*sg,.04,'f3e2c7')
    # Recessed open timber gates and dark iron bosses.
    for s in [-1,1]:
        box(x+s*2.252,.55,1.13,.06,3.55,2.26,red)
        for z in [.2,1.28,2.02]:
            box(x+s*2.22,.55,z,.035,3.6,.065,'392e2e')
    for a in (-1,1):
        for z in (.32,.84,1.35,1.86):
            box(x+a*2.492,0,z,.484,6.135,.495,R.choice(stones))
        box(x+a*2.48,0,2.27,.65,6.265,.18,stones[3])
for j in range(1):courses(-14,14,5.18,5.60)
for z,w,d,h,c in [(5.66,28.28,6.19,.15,'a89989'),(5.79,28.4,6.24,.17,'f0e0cb')]:
    box(0,0,z,w,d,h,c)
finish('01  육축 • three vaulted passages')
for s in (-1,1):
    y=s*3.00
    box(0,y,6.15,27.83,.31,.58,'c8bcab')
    for j in range(24):
        x=-13.8+1.15*(j+.5)
        box(x,y,6.18,1.135,.34,.56,R.choice(stones))
        rect(x,y+s*.177,6.17,.17,.22,'5a5350',s)
        rect(x,y+s*.181,6.14,.094,.16,'322f33',s)
        box(x,y,6.505,1.151,.49,.124,'7b7874')
        box(x,y,6.574,1.146,.45,.045,'c1b4a2')
    for j in range(9):
        x=-13.8+3.45*j
        box(x,y,6.30,.24,.49,.89,'dacbb3')
        box(x,y,6.78,.325,.54,.085,'efe0c8')
        post(x,y,6.80,6.93,.145,'c8bcae',8,.062)
    box(s*13.79,0,6.18,.32,6,.68,'d8cbb7')
    box(s*13.79,0,6.53,.41,6,.12,'817d77')
finish('02  여장 • crenellations and coping')
# Two-storey timber gallery. The painted bands, shutters and gold peonies
# sit on the surface, so their lines remain crisp without loading bitmaps.
def timber(base,cap,w,d,upper):
    box(0,0,base+.06,2*w+.12,2*d+.2,.16,deep)
    box(0,0,(base+cap)/2,w*2-.10,d*2-.1,cap-base,deep)
    for s in (-1,1):
        for j in range(3):
            mid=w*2/3*(j-1)
            width=2*w/3-.40
            for k in range(6):
                x=mid+width*(k-2.5)/6
                y=s*d
                panel=width/6-.064
                z0=base+.62;z1=cap-.54
                box(x,y,(z0+z1)/2,panel,.097,z1-z0,teal if upper else pine)
                rect(x,y+s*.051,(z0+z1)/2,panel-.105,z1-z0-.115,'263f40' if upper else '244743',s)
                for n in range(4):
                    rect(x+(n-1.5)*(panel-.12)/4,y+s*.059,(z0+z1)/2,.034,z1-z0-.11,mint if upper else teal,s)
                for n in (0.19,.5,.81):
                    rect(x,y+s*.065,z0+(z1-z0)*n,panel-.08,.025,'92bd85',s)
                rect(x,y+s*.054,base+.335,panel,.41,red,s)
                rect(x,y+s*.058,base+.335,panel-.09,.31,brick,s)
                if k%2==0:rect(x+panel*.445,y+s*.074,z0+.11,.045,.19,ochre,s)
            box(mid,s*(d+.06),base+.58,width+.2,.12,.085,brick)
            box(mid,s*(d+.06),cap-.54,width+.16,.11,.075,ochre)
        for j in range(4):
            x=-w+w*2*j/3
            post(x,s*d,base,cap-.1,.245,red,12,.214)
            for h,r,c in [(.06,.28,'d2b68c'),(.18,.26,deep),(.25,.25,brick),(cap-base-.72,.244,mint),(cap-base-.62,.25,teal),(cap-base-.54,.25,ochre)]:
                post(x,s*d,base+h-.042,base+h+.042,r,c,10)
        for k in range(4):
            y=(k-1.5)*(d/2)
            box(s*w,y,(base+cap)/2,.1,d/2-.07,cap-base-.32,red)
            box(s*(w+.045),y,(base+cap)/2+.02,.14,d/2-.16,cap-base-.91,pine)
            for j in range(3):
                box(s*(w+.12),y+(j-1)*d*.11,(base+cap)/2+.02,.033,.049,cap-base-.93,teal)
        for y in (-d*.32,d*.32):
            post(s*w,y,base,cap,.18,brick)
    for off,dw,dh,c in [(-.43,.44,.17,red),(-.32,.54,.07,ochre),(-.14,.57,.30,pine),(.035,.61,.065,mint),(.13,.82,.13,teal),(.245,1.12,.098,deep),(.343,1.40,.11,pine),(.412,1.45,.06,mint)]:
        box(0,0,cap+off,w*2+dw,d*2+dw,dh,c)
    for s in (-1,1):
        for j in range(16):
            x=-w+2*w*j/15
            for off,bw,bd,bh,c in [(-.43,.32,.86,.18,teal),(-.29,.51,1.24,.13,pine),(-.17,.64,1.56,.13,red),(-.09,.56,1.70,.065,ochre),(.005,.82,1.83,.13,mint),(.13,.51,2.0,.13,red),(.232,.71,2.16,.085,teal),(.315,.85,2.28,.10,pine)]:
                box(x,s*d,cap+off,bw,bd,bh,c)
            flower(x,s*(d+1.156),cap+.193,.195,s)
            if j<15:
                xm=x+w/15
                flower(xm,s*(d+.314),cap-.121,.141,s)
                for k in (-1,1):rect(xm+k*.23,s*(d+.321),cap-.121,.17,.046,mint,s)
        for j in range(5):
            y=-d+2*d*j/4
            for off,r,c in [(-.2,1,teal),(-.07,1.38,brick),(.07,1.69,mint),(.20,1.96,red),(.32,2.2,pine)]:
                box(s*w,y,cap+off,r,.52,.138,c)
    finish(('05' if upper else '03')+'  목조 • '+('upper' if upper else 'lower')+' shutters and dancheong')
timber(5.88,8.91,9.57,2.39,False)
timber(10.67,12.78,8.68,2.08,True)
def roof(label,z,w,d,w1,d1,rise,tip,upper):
    def pt(face,u,t,height=0):
        # Moving inward from each eave, the slope grows steeper.
        x=(1-t)*w+t*w1;y=(1-t)*d+t*d1
        crest=tip*(abs(u)**3.7)*(1-t*.84)
        h=z+rise*(.24*t+.76*t*t)+crest+height
        return [(u*x,-y,h),(x,u*y,h),(-u*x,y,h),(-x,-u*y,h)][face]
    for face in range(4):
        across=d if face%2 else w
        count=round(2*across/.265)
        # Underside, fascia with painted bands, and raised barrel-tile ribs.
        for i in range(count):
            a=-1+i*2/count;b=a+2/count;mid=(a+b)/2
            tEnd=.9 if upper and face%2 else 1
            for lo,hi,c in [(-.43,-.315,pine),(-.315,-.23,red),(-.23,-.17,ochre),(-.17,-.11,mint),(-.11,.005,'263447')]:
                tile([pt(face,a,0,lo),pt(face,b,0,lo),pt(face,b,0,hi),pt(face,a,0,hi)],c)
            for j in range(3):
                t=j/3;u=(j+1)/3
                tile([pt(face,a,t,-.42),pt(face,b,t,-.42),pt(face,b,u,-.42),pt(face,a,u,-.42)],pine if i%2 else '306759',True)
            c=R.choice(slate)
            for j in range(5):
                t=j/5;u=(j+1)/5
                tile([pt(face,a,t),pt(face,b,t),pt(face,b,u),pt(face,a,u)],c)
            # One continuous rounded fin per tile column.
            strips=[];quads=[]
            for j in range(6):
                t=j*tEnd/5
                for off,h in [(-.29,.004),(-.118,.063),(.13,.063),(.29,.004)]:
                    strips.append(pt(face,mid+off*2/count,t,h*(1-.36*t)))
                if j>0:
                    for k in range(3):
                        idx=(j-1)*4+k;quads.append((idx,idx+1,idx+5,idx+4))
            add(strips,quads,R.choice(['45546b','4c5e73','4a566c','435065']),True)
            if face%2==0:
                sg=-1 if face==0 else 1
                p=pt(face,mid,0,-.036)
                disc(p[0],p[1]+sg*.008,p[2],.101,'53627b',8,sg)
                disc(p[0],p[1]+sg*.012,p[2],.045,'88909b',6,sg)
                p=pt(face,mid,0,-.35)
                disc(p[0],p[1]+sg*.009,p[2],.073,'acc996',7,sg)
        # Raised hip ridges and the procession of japsang on the corners.
        for j in range(8):
            a=j/8; b=(j+1)/8
            rod(pt(face,-1,a,.075),pt(face,-1,b,.075),.177,'58687a',8,.177)
            rod(pt(face,-1,a,.188),pt(face,-1,b,.188),.095,'87919a',7)
        for k in range(6):
            t=.075+.062*k
            x,y,h=pt(face,-1,t,.23)
            dir=Vector((x,y,0)).normalized()
            post(x,y,h,h+.24,.14,'394955',7,.084)
            rod((x,y,h+.21),Vector((x,y,h+.275))+dir*.105,.099,'344153',6,.053)
        x,y,h=pt(face,-1,0,.13)
        dir=Vector((x,y,0)).normalized()
        p=Vector((x,y,h))
        rod(p,p+dir*.32+Vector((0,0,.27)),.178,'4d6175',8,.095)
    if upper:
        # The gently cambered ridge and its raised end ornaments.
        def ridge(t,h):return (t*w1,0,z+rise+.16*tip*(abs(t)**3.7)+h)
        for j in range(14):
            a=-1+j/7;b=a+1/7
            for off,r,c in [(.046,.223,'5e6877'),(.247,.143,'abb1ae'),(.38,.084,'5b6a7d')]:
                rod(ridge(a,off),ridge(b,off),r,c,8,r)
        for s in [-1,1]:
            x,y,h=ridge(s,.08)
            polyxz([(x-s*.55,h+.1),(x+s*.03,h),(x+s*.44,h+.52),(x+s*.33,h+.77),(x+s*.19,h+.49),(x-s*.31,h+.35)],0,.37,'536378')
            post(x-s*.26,0,h+.22,h+.56,.17,'38465b',8,.074)
    finish(label)
roof('04  처마 • lower tiled hip',9.52,12.84,4.78,8.95,2.25,1.22,.79,False)
roof('06  용마루 • main tiled roof with ridge ornaments',13.385,11.92,4.47,6.55,0,2.64,.83,True)
# Restored black and gold plaque, read from right to left.
for sg in (-1,1):
    y=sg*2.60
    box(0,y,11.963,4.37,.205,1.603,deep)
    box(0,y+sg*.115,11.963,4.24,.052,1.473,ochre)
    box(0,y+sg*.151,11.963,4.123,.035,1.363,'131d24')
    for s in (-1,1):
        for k in (-1,1):disc(s*1.99,y+sg*.171,11.963+k*.586,.037,'f5d57d',8,sg)
finish('07  현판 • lacquer and gilt edge')
fontpath=os.environ.get('SEOUL_FONT','/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc')
font=bpy.data.fonts.load(fontpath)
for sg in (-1,1):
    cu=bpy.data.curves.new('門化光','FONT');cu.body='門化光';cu.font=font
    cu.resolution_u=4;cu.align_x='CENTER';cu.align_y='CENTER';cu.space_character=1.16;cu.extrude=.001;cu.materials.append(goldleaf)
    obj=bpy.data.objects.new('08  光化門 • gold leaf lettering',cu);gate.objects.link(obj)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    minp=[min(v.co[i] for v in obj.data.vertices) for i in range(3)]
    maxp=[max(v.co[i] for v in obj.data.vertices) for i in range(3)]
    for v in obj.data.vertices:
        v.co.x=(v.co.x-(minp[0]+maxp[0])/2)*3.684/(maxp[0]-minp[0])
        v.co.y=(v.co.y-(minp[1]+maxp[1])/2)*1.045/(maxp[1]-minp[1])
    obj.rotation_euler=(pi/2,0,0 if sg<0 else pi)
    obj.location=(0,sg*2.78,11.963)
    obj.select_set(False)
# Brutalist concrete shaft with stacked glazed observation lounges, open
# service decks, antenna panels, a two-tone broadcast mast and red beacons.
collection=tower
concrete='e6dccd';silver='e2e7e8';rim='9faeba';metal='566674';steel='394b61';dark='293948'
blue='386385';glass='405979';tealglass='618599';coral='e04e42'
def level(a,b,r,c,r2=None,n=48):post(0,0,a,b,r,c,n,r2)
def xy(r,a,h):return (r*cos(a),r*sin(a),h)
def ring(z,r,w,c,n=40,m=5):
    P=[];Q=[]
    for i in range(n):
        a=2*pi*i/n
        for j in range(m):
            b=2*pi*j/m
            P.append(xy(r+w*cos(b),a,z+w*sin(b)))
            k=i*m+j; k2=i*m+(j+1)%m
            Q.append((k,(k+m)%(m*n),(k2+m)%(m*n),k2))
    add(P,Q,c,True)
def rail(z,r,h,c,n):
    for j in range(n):
        x,y,_=xy(r,2*pi*j/n,z)
        post(x,y,z,z+h,.022,c,5)
    for off in [.48,1]:ring(z+off*h,r,.022,c,n)
def wedge(a,b,r,z0,z1,c,r2=None):
    if r2==None:r2=r
    tile([xy(r,a,z0),xy(r,b,z0),xy(r2,b,z1),xy(r2,a,z1)],c)
def slats(z,h,r,n,w,d,c,r2=None):
    for i in range(n):
        a=i*2*pi/n
        if r2==None:
            x,y,_=xy(r,a,z)
            box(x,y,z+h/2,d,w,h,c,a)
        else:
            rod(xy(r,a,z),xy(r2,a,z+h),w/2,c,5)
level(0,.13,2.27,metal);level(.13,.32,2.13,concrete)
level(.32,1.53,1.985,glass)
slats(.30,1.28,2.00,32,.065,.072,silver)
level(1.53,1.67,2.19,steel);level(1.67,1.79,2.25,silver)
level(1.79,1.91,2.03,rim)
level(1.90,3.05,1.56,concrete,1.22)
rail(1.89,1.95,.26,metal,24)
level(3.04,18.375,1.22,concrete,.886)
for j in range(16):
    a=j*2*pi/16
    rod(xy(1.225,a,3.03),xy(.89,a,18.37),.026,'f2eadc',6,.016)
for h in (3.16,4.58,6,7.42,8.84,10.26,11.68,13.1,14.52,15.94,17.36):
    r=1.22-(h-3.04)*.334/15.335
    level(h,h+.032,r+.006,'c3bbaf')
for j in range(2):
    a=j*pi
    for i in range(15):
        h=3.47+i*.945
        r=1.22-(h-3.04)*.334/15.335+.008
        wedge(a-.083,a+.083,r,h,h+.281,steel,r-.006)
level(17.87,18.02,1.01,rim)
level(18.0,18.15,1.08,steel,1.34)
level(18.15,18.25,1.34,silver)
rail(18.22,1.293,.27,metal,24)
finish('01  탑신 • fluted concrete shaft')
level(18.22,18.68,.956,metal)
level(18.68,19.04,.98,'889ca9',1.38)
level(19.04,19.68,1.38,'d2d6d6',2.406)
slats(19.03,.67,1.405,36,.066,.056,silver,2.443)
level(19.66,19.79,2.51,steel)
level(19.79,19.96,2.61,silver,2.73)
level(19.96,20.015,2.73,metal)
level(20.01,20.37,2.56,dark)
level(20.37,20.51,2.72,concrete)
level(20.51,20.63,2.75,metal)
level(20.63,21.31,2.586,dark,2.735)
level(21.31,21.45,2.856,silver)
level(21.45,21.53,2.813,metal)
level(21.53,22.20,2.57,dark)
level(22.20,22.32,2.75,silver)
level(22.32,22.41,2.702,metal)
level(22.41,23.20,2.57,dark,2.73)
level(23.20,23.28,2.81,steel)
level(23.28,23.43,2.914,silver)
level(23.43,23.56,2.7,silver,2.31)
level(23.56,23.68,2.31,metal)
lit=[]
for j,(h,h2,r,r2) in enumerate([(20.04,20.36,2.587,2.587),(20.657,21.288,2.61,2.761),(21.56,22.169,2.594,2.594),(22.44,23.18,2.596,2.761)]):
    for i in range(48):
        a=i*pi/24; b=a+pi/24
        panel=(a+.007,b-.007,r,h,h2,glass,r2)
        if R.random() < [.18,.49,.32,.62][j]:lit.append(panel)
        else:
            wedge(a+.007,b-.007,r,h,h2,R.choice([blue,tealglass,'7692a6','48647b','4d748f']),r2)
        rod(xy(r,a,h),xy(r2,a,h2),.018,'a5b7bf',5)
    ring(h+.07,r+.023,.018,silver,48)
rail(23.65,2.253,.27,steel,32)
level(23.66,24.17,1.84,steel)
slats(23.73,.38,1.86,32,.11,.12,rim)
level(24.165,24.30,2.07,silver)
level(24.30,24.70,1.29,metal,1.11)
ring(24.425,1.35,.05,'dce3df')
rail(24.25,1.92,.25,rim,24)
for i in range(9):
    a=i*2*pi/9
    x,y,_=xy(1.61,a,0)
    post(x,y,24.28,24.99,.028,rim,5)
    box(x,y,24.845,.078,.175,.42,'e8e4d9',a)
finish('02  전망대 • observation decks')
for t in lit:wedge(*t)
finish('03  창가 • dining room windows',warm)
for z,r in [(20.54,2.764),(22.33,2.755),(23.345,2.926)]:
    level(z,z+.048,r,'ffffff')
finish('04  테두리 • deck lights',white)
# Openwork mast and alternating aviation markings.
level(24.67,25.82,1.02,concrete,.757)
slats(24.71,1.08,1.02,16,.08,.08,silver,.77)
level(25.76,25.86,1.04,steel)
level(25.86,25.96,1.01,silver)
for i in range(9):
    z=25.93+.623*i
    r=.572-i*.032
    c=coral if i%2==0 else silver
    level(z,z+.623,r,c,r-.032,18)
    for j in range(8):
        a=j*pi/4
        rod(xy(r+.033,a,z),xy(r+.001,a,z+.624),.034,c,6)
        rod(xy(r+.033,a,z),xy(r+.001,a+pi/4,z+.624),.018,c,4)
    if i in [0,3,5,8]:
        level(z+.534,z+.627,r+.212,metal,None,24)
        ring(z+.627,r+.215,.032,silver,24)
        for j in range(6):
            a=j*2*pi/6
            x,y,_=xy(r+.122,a,z)
            box(x,y,z+.287,.088,.177,.44,'efede1' if i%2 else coral,a)
for i in range(6):
    h=31.537+i*.588
    r=.253-.024*i
    level(h,h+.589,r,coral if i%2==1 else silver,r-.024,12)
    level(h+.548,h+.585,r+.047,steel,None,12)
level(35.064,35.88,.075,silver,.044,10)
finish('05  안테나 • antenna lattice')
for z,r in [(19.98,2.734),(23.462,2.81),(25.967,1.031),(30.05,.62),(33.39,.212)]:
    for k in range(4):
        x,y,_=xy(r,k*pi/2,z)
        post(x,y,z,z+.108,.081,'ffffff',8,.051)
level(35.81,36,.116,'ffffff',.065,10)
finish('06  표지등 • aviation beacons',redlight)
def export(c,file):
    bpy.ops.object.select_all(action='DESELECT')
    for o in c.objects:o.select_set(True)
    bpy.context.view_layer.objects.active=c.objects[0]
    bpy.context.view_layer.update()
    P=[o.matrix_world@Vector(v) for o in c.objects for v in o.bound_box]
    print(c.name,'bounds',[tuple(round(op(v[i] for v in P),3) for i in range(3)) for op in (min,max)])
    bpy.ops.export_scene.gltf(filepath=str(out/file),export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_cameras=False,export_lights=False,export_texcoords=False,export_tangents=False)
export(gate,'gate.glb');export(tower,'tower.glb')
# Stage the two buildings side by side only in the native file.
for obj in tower.objects:obj.location.x+=22
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=None
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.shading.color_type='VERTEX'
        area.spaces.active.shading.show_cavity=True
        area.spaces.active.region_3d.view_distance=48
        area.spaces.active.region_3d.view_location=(3,0,13)
        area.spaces.active.region_3d.view_rotation=(Vector((0,0,0))-Vector((6,-38,3))).to_track_quat('-Z','Y')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/'landmarks.blend'),compress=True)
