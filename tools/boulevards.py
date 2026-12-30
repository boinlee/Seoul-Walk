"""Join directed OSM ways for moving scenery. Distances use the game map's
local plane. Routes, vehicles and their frequencies are fictional.
"""
import sys
import json
from collections import defaultdict
from pathlib import Path

import osmium as osm
from shapely import LineString, Point, box
from extract_seoul import point, nearby, WIDTH, DEPTH
from pack_seoul import quantize, style

# Prefer long continuous, divided streets where walkers have their own paths.
roads = set('자양로 송파대로 아차산로 왕십리로 퇴계로 고산자로 창경궁로 삼일대로 종로 양화로 신촌로 신촌역로 마포대로 한강대로 통일로 백범로 천호대로 여의대로 광나루로 을지로 원효로 율곡로 서강로 서강대교 세종대로 성산로 올림픽로 동호로 동작대로 성수일로 청계천로 의사당대로 동교로 청파로 서빙고로 연세로 남대문로 소공로 연희로 충무로 성수대교 한강대교 원효대교 소월로 독막로 홍익로 연남로 동교로 성수이로 마장로 장충단로'.split())
aliases = {'송파대로':'자양로', '서강대교':'서강로', '원효대교':'원효로', '한강대교':'한강대로'}
bounds = box(2,2,WIDTH-2,DEPTH-2)
dest = Path(__file__).resolve().parents[1]/'site/dist/districts/avenues.js'


def extract(path):
    src = (osm.FileProcessor(path).with_locations()
           .with_filter(osm.filter.EntityFilter(osm.osm.WAY))
           .with_filter(osm.filter.KeyFilter('highway')))
    for w in src:
        get = w.tags.get
        if len(w.nodes)<2 or not nearby(w.nodes[0].location) or get('highway') not in ['motorway','primary','secondary','trunk','tertiary'] or get('tunnel','no')!='no' or get('area')=='yes':
            continue
        yield [w.id,get('name',''),get('highway'),get('oneway',''),get('lanes',''),get('bridge',''),get('layer',''),[point(p) for p in w.nodes]]


def lines(data):
    edges = {}
    starts, ends = defaultdict(list), defaultdict(list)
    for k, name, kind, one, lanes, bridge, layer, xy in data:
        if name not in roads or one not in ('yes','-1') or style(kind, lanes)[1]<6.3:
            continue
        if one=='-1':
            xy.reverse()
        name = aliases.get(name, name)
        a, b = (name,*xy[0]), (name,*xy[-1])
        if a==b:
            continue
        starts[a].append(k)
        ends[b].append(k)
        edges[k] = (a,b,xy)
    used = set()
    def unambiguous(key):
        if len(starts[key])!=1 or len(ends[key])!=1:
            return False
        # A divided road may turn into its opposite direction at the median.
        a = edges[ends[key][0]][2][-2]
        b = edges[starts[key][0]][2][1]
        _, x, z = key
        return (x-a[0])*(b[0]-x)+(z-a[1])*(b[1]-z)>0
    for i,(start,_,_) in edges.items():
        if i in used or unambiguous(start):
            continue
        path = []
        while i not in used:
            used.add(i)
            a,b,pts = edges[i]
            path.extend(pts if not path else pts[1:])
            if not unambiguous(b):
                break
            i = starts[b][0]
        geometry = LineString(path).intersection(bounds)
        for part in getattr(geometry, 'geoms', [geometry]):
            if part.length>340:
                yield start[0], part.simplify(.26)


def generate(data):
    result = []
    data = list(data)
    for name, path in lines(data):
        key=''
        if path.distance(Point(16868,7200))<24 and name=='자양로':
            key = 'south' if path.coords[0][1]<path.coords[-1][1] else 'north'
        result.append([key,name,quantize(path.coords)])
    result.sort(key=lambda r:(r[0],r[1],r[2][0],r[2][1]))
    assert sorted(k for k,*_ in result if k)==['north','south']
    # The west deck is unnamed in this extract. Both bridge ways have
    # their own one-way direction. Keep their OSM orientation.
    for osm_id,name,kind,one,lanes,bridge,layer,pts in data:
        if osm_id in (204683967,452567350) and one=='yes':
            result.append(['','원효대교',quantize(LineString(pts).simplify(.26).coords)])
    # Roads with a shared axis have a centre stripe and right-hand traffic
    # on both sides. Stay clear of single-lane alleys and short fragments.
    for osm_id,name,kind,one,lanes,bridge,layer,pts in data:
        if name not in roads or one not in ('','no') or bridge or style(kind,lanes)[1]<9.6:
            continue
        path = LineString(pts).simplify(.26)
        if path.length<345 or not bounds.contains(path):
            continue
        for way in (path.coords,list(reversed(path.coords))):
            result.append(['',name,quantize(way),2.15])
    with dest.open('w') as f:
        f.write('// tools/boulevards.py · © OpenStreetMap contributors · ODbL 1.0\nexport const avenues=[\n')
        f.write(',\n'.join('  '+json.dumps(row,ensure_ascii=False,separators=(',',':')) for row in result))
        f.write('\n];\n')
    print(len(result), 'paths', len({row[1] for row in result}), 'corridors')


if __name__=='__main__':
    generate(extract(sys.argv[1]))
