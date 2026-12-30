"""Fit a small evening market to dry, unused spaces along Songpa-daero.
All stalls are fictional. Use the existing OSM tiles and transport overlay.
"""
import json
import math
from shapely import LineString, Polygon
from barriers import decode
from yongsan import occupied, root, OUTPUT

def places(pair=(8,9), east=range(16,18), south=range(7,9), start=5062, count=131, step=8.63):
    course=next(q for q in json.loads((OUTPUT/'courses.json').read_text())['courses'] if q[:2]==list(pair))
    path=LineString(list(decode(course[3])))
    yield from fit(path, occupied(path, east, south), start, count, step)


def fit(path, fixed, start, count, step, reserved=()):
    seen=list(reserved)
    for i in range(count):
        distance=start+i*step
        p=path.interpolate(distance)
        a,b=path.interpolate(distance-4),path.interpolate(distance+4)
        if a.distance(b)<7.6:continue
        for side in (-1,1):
            if (i+side)%4==0:continue
            angle=round(math.atan2(side*(a.y-b.y),side*(b.x-a.x)),4)
            s,c=math.sin(angle),math.cos(angle)
            w=5.6+.4*((i+side)%4)
            d=4.1 if i%2 else 4.8
            for gap in [4.45,6.2,8.7,11.6,14.1,17.3]:
                x,z=round(p.x-s*gap,1),round(p.y-c*gap,1)
                def pt(u,v):return (x+c*u+s*v,z-s*u+c*v)
                env=Polygon([pt(u,v) for u,v in [(-w/2-.25,1.63),(w/2+.25,1.63),
                                                  (w/2+.25,-d-.3),(-w/2-.25,-d-.3)]])
                if len(fixed.query(env,predicate='intersects')):continue
                approach=LineString([pt(0,1.38),pt(0,gap)])
                if any(q.intersects(env) or q.intersects(approach) for q in seen):continue
                seen.append(env)
                yield [round(x*10),round(z*10),round(angle*10000),round(w*10),round(d*10),round(distance)]
                break

if __name__=='__main__':
    rows=list(places())
    data='// tools/songpa.py · game stalls on © OpenStreetMap contributor data · ODbL 1.0\n'
    data+='export const songpaRows=[\n'+',\n'.join('  '+json.dumps(r,separators=(',',':'))for r in rows)+'\n];\n'
    (root/'songpa-data.js').write_text(data)
    print(len(rows),'market units')
