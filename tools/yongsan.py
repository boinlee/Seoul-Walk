"""Fit temporary game market stalls to the Namyeong / Wonhyo walking route.
Uses the same OpenStreetMap snapshot as the rest of the city. Personal and
business names are never exported. Pins influence stock, not building shapes.
"""
import json
import math
import sys
from collections import Counter

import osmium as osm
from shapely import LineString, Point, Polygon, STRtree, box

from barriers import decode
from namyeong import adjust
from extract_seoul import point
from pack_seoul import OUTPUT

categories = {
    'cafe':'coffee', 'restaurant':'meal', 'fast_food':'meal', 'bakery':'bread',
    'convenience':'grocery', 'supermarket':'grocery', 'greengrocer':'grocery',
    'clothes':'dress', 'tailor':'dress', 'books':'book', 'florist':'flower',
    'electronics':'screen', 'computer':'screen', 'camera':'camera',
    'pastry':'bread', 'ice_cream':'cream', 'optician':'glasses', 'music':'record'
}
root=OUTPUT.parents[1]/'districts'

def source(path,route):
    objects=(osm.FileProcessor(path,osm.osm.NODE)
             .with_filter(osm.filter.KeyFilter('amenity','shop','craft')))
    pins=[]
    for item in objects:
        if not (126.948<item.location.lon<126.988 and 37.530<item.location.lat<37.549):
            continue
        category=next((categories.get(item.tags.get(k)) for k in ('amenity','shop','craft')
                       if item.tags.get(k) in categories),None)
        if category:
            x,z=point(item.location)
            if route.distance(Point(x,z))<62:
                pins.append([round(x*10),round(z*10),category])
    return sorted(pins)

def occupied(route, east=range(4,8), south=range(4,7)):
    geometries=[]
    seen=set()
    for i in east:
        for j in south:
            for kind,key,*r in json.loads((OUTPUT/f'{i}-{j}.json').read_text()):
                if (kind,key) in seen:continue
                seen.add((kind,key))
                if kind in ('b','a','p'):
                    p=Polygon(list(decode(r[-2]))).buffer(0)
                    if p.distance(route)>80:continue
                    geometries.append(p.buffer(.68 if kind=='b' else .88))
                else:
                    p=LineString(list(decode(r[-1])))
                    if p.distance(route)>80:continue
                    geometries.append(p.buffer((r[2]/20 if kind=='r' else 1.2)+.81))
    transit=json.loads((OUTPUT/'transit.json').read_text())
    for kind,_,__,x,z,*rest in transit['stops']:
        p=Point(x/10,z/10)
        if p.distance(route)<75:geometries.append(p.buffer(4.1 if kind==1 else 2.67))
    for _,flat in transit['walks']:
        p=LineString(list(decode(flat)))
        if p.distance(route)<75:geometries.append(p.buffer(3.1))
    geometries.extend([box(6263,5280,6319,5420),box(7480,4914,7537,5027)])
    return STRtree(geometries)

def plots(route):
    fixed=occupied(route)
    used=[]
    for i in range(219,776):
        d=i*7.83
        p,a,b=[route.interpolate(d+v) for v in (0,-3,3)]
        if a.distance(b)<5.76:continue
        # Break the frontage at junctions and leave open intervals at least
        # every three or four stalls. A second setback can clear a wide road.
        for sign in (-1,1):
            if (i+sign)%5==0 or (i+3*sign)%8==2:continue
            heading=math.atan2(a.y-b.y,b.x-a.x)+(math.pi if sign>0 else 0)
            angle=round(math.atan2(math.sin(heading),math.cos(heading)),4)
            s,c=math.sin(angle),math.cos(angle)
            w=round(5.6+.35*((i*13+sign)%5),1)
            depth=4.3 if i%3==1 else 5.6
            for gap in (4.9,7.8,11.3,15.6,19.6,24.8):
                x,z=round(p.x-s*gap,1),round(p.y-c*gap,1)
                def local(u,v):return (x+u*c+v*s,z-u*s+v*c)
                envelope=Polygon([local(u,v) for u,v in [(-w/2-.19,1.43),(w/2+.19,1.43),
                                                         (w/2+.19,-depth-.26),(-w/2-.19,-depth-.26)]])
                if len(fixed.query(envelope,predicate='intersects')):continue
                if any(envelope.intersects(q) for q in used[-28:]):continue
                # Don't put a shop through a different block set back from
                # the street or hide the entrance against another building.
                approach=LineString([local(0,1.4),local(0,gap)])
                if any(approach.intersects(q) for q in used[-28:]):continue
                used.append(envelope)
                yield [int(round(x*10)),int(round(z*10)),round(angle*10000),round(10*w),round(10*depth),round(d)]
                break

def main(path):
    course=next(q for q in json.loads((OUTPUT/'courses.json').read_text())['courses'] if q[:2]==[3,6])
    points=list(decode(course[3]))
    adjust(points,reverse=True)
    route=LineString(points)
    pins=source(path,route)
    rows=list(plots(route))
    output='// tools/yongsan.py · © OpenStreetMap contributors · ODbL 1.0\n'
    for title,records in [('tradePins',pins),('marketRows',rows)]:
        output+='export const '+title+'=[\n'+',\n'.join(
            '  '+json.dumps(row,separators=(',',':')) for row in records)+'\n];\n'
    (root/'yongsan-data.js').write_text(output)
    print('Stalls',len(rows),Counter(row[-1]//500 for row in rows),'pins',len(pins))

if __name__=='__main__':main(sys.argv[1])
