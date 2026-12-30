"""Street scenery on the Hongdae to Yeouido route and the mapped floating stage.
The small shops, picnic places and evening stalls are game designs.
"""
import json
import math
import sys
import osmium as osm
from shapely import LineString, Polygon, Point, STRtree
from extract_seoul import point
from songpa import places, root, decode, OUTPUT

def read(name):
    return json.loads((OUTPUT/(name+'.json')).read_text())

def stage_pin(pbf):
    nodes=osm.FileProcessor(pbf,osm.osm.NODE).with_filter(osm.filter.IdFilter([2669689424]))
    for o in nodes:
        assert o.tags.get('amenity')=='theatre' and '물빛무대' in o.tags.get('name')
        return point(o.location)
    raise ValueError('Floating stage pin missing')

def picnic(course,stage):
    fixed,parks=[],[]
    for key in ('1-6','2-6','3-6','2-7'):
        for kind,_,*r in read(key):
            if kind in 'bap':
                area=Polygon(list(decode(r[-2])),[list(decode(h)) for h in r[-1]]).buffer(0)
                if kind=='p':parks.append(area)
                else:fixed.append(area.buffer(1.35))
            else:
                line=LineString(list(decode(r[-1])))
                fixed.append(line.buffer((r[2]/20 if kind=='r' else 1.2)+1.05))
    for _,_,_,x,z,*rest in read('transit')['stops']:
        fixed.append(Point(x/10,z/10).buffer(5))
    fixed.extend(LineString(list(decode(row[3]))).buffer(2.8) for row in read('courses')['courses'])
    fixed.extend((Point(stage).buffer(52),Point(course.interpolate(3893)).buffer(27)))
    masks=STRtree(fixed)
    seen=[]
    for i in range(61):
        m=3410+19.3*i
        a,p,b=[course.interpolate(m+q) for q in (-3,0,3)]
        if a.distance(b)<5.56 or 4170<m<4310:continue
        for side in ((1,-1) if i%2==0 else (-1,1)):
            angle=round(math.atan2(side*(a.y-b.y),side*(b.x-a.x)),4)
            s,c=math.sin(angle),math.cos(angle)
            for gap in (5.5,7.7,10.8,14.5):
                x,z=round(p.x-s*gap,1),round(p.y-c*gap,1)
                def pt(u,v):return (x+c*u+s*v,z-s*u+c*v)
                box=Polygon([pt(u,v) for u,v in [(-3.45,2.25),(3.45,2.25),(3.45,-2.55),(-3.45,-2.55)]])
                if not any(park.contains(box) for park in parks):continue
                if len(masks.query(box,predicate='intersects')) or any(box.distance(g)<4 for g in seen):continue
                seen.append(box)
                yield [x,z,angle,round(m),gap]
                break
            else:continue
            break

if __name__=='__main__':
    stage=stage_pin(sys.argv[1])
    line=LineString(list(decode(next(r[3] for r in read('courses')['courses'] if r[:2]==[7,6]))))
    streets=list(places((7,6),range(1,4),range(4,6),687,121,8.36))
    lawn=list(picnic(line,stage))
    out='// tools/mapo.py · © OpenStreetMap contributors · ODbL 1.0 · fictional shops and park furnishings\n'
    for name,rows in [('floatingStage',stage),('mapoRows',streets),('picnics',lawn)]:
        out+='export const '+name+'=[\n'+',\n'.join('  '+json.dumps(row,separators=(',',':')) for row in rows)+'\n];\n'
    (root/'mapo-data.js').write_text(out)
    print(stage,len(streets),'buildings,',len(lawn),'picnic sites')
