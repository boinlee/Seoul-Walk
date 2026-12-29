"""Read the Geofabrik South Korea PBF once, crop to the Seoul walk.
The intermediate JSONL is local only. No user metadata or private addresses.
"""
import json
import sys
from collections import Counter

import osmium as osm

ORIGIN = (126.9, 37.590)
METRES = (88340, 110990)
WIDTH, DEPTH = 20480, 10240


def point(p):
    return [round((p.lon-ORIGIN[0])*METRES[0], 2), round((ORIGIN[1]-p.lat)*METRES[1], 2)]


def nearby(p):
    return 126.887 < p.lon < 127.145 and 37.485 < p.lat < 37.603


def main(path, dest):
    counts = Counter()
    keys = ('natural', 'building', 'water', 'leisure', 'landuse', 'waterway')
    source = (osm.FileProcessor(path).with_locations()
              .with_areas(osm.filter.KeyFilter(*keys))
              .with_filter(osm.filter.EntityFilter(osm.osm.WAY | osm.osm.AREA))
              .with_filter(osm.filter.KeyFilter('highway','barrier',*keys)))
    with open(dest, 'w', encoding='utf-8') as fp:
        def emit(*fields):
            counts[fields[0]] += 1
            fp.write(json.dumps(fields, ensure_ascii=False, separators=(',', ':'))+'\n')
        for item in source:
            tag=item.tags.get
            if item.is_way():
                road=tag('highway','')
                stream=tag('waterway','')
                wall=tag('barrier','')
                if not road and stream not in ('river','stream','canal') and wall!='city_wall':
                    continue
                if len(item.nodes)<2 or not nearby(item.nodes[0].location):
                    continue
                pts=[point(p) for p in item.nodes if p.location.valid()]
                if len(pts)<2:
                    continue
                if road and tag('area')!='yes' and tag('indoor')!='yes':
                    if tag('tunnel') in ('yes','building_passage') or tag('location')=='underground':
                        continue
                    if road in ('construction','proposed','platform','elevator','corridor','raceway'):
                        continue
                    br=tag('bridge','no')!='no'
                    foot=tag('foot') not in ('no','private') and tag('access') not in ('private','no')
                    emit('r',road,tag('name',''),br,foot,tag('lanes',''),pts)
                elif stream and tag('tunnel','no')=='no':
                    emit('s',stream,tag('name',''),pts)
                elif wall=='city_wall':
                    emit('w',pts)
                continue
            if tag('building') not in (None,'no','roof','construction','bridge') and tag('location')!='underground':
                kind='b'
            elif tag('natural')=='water' or tag('water') in ('lake','river','pond','canal') or tag('waterway')=='riverbank':
                kind='a'
            elif tag('leisure') in ('garden','park','pitch','playground','nature_reserve') or tag('landuse') in ('forest','grass','meadow','village_green','recreation_ground') or tag('natural') in ('grassland','wood','scrub','heath'):
                kind='p'
            else:
                continue
            for outer in item.outer_rings():
                if not outer or not outer[0].location.valid():
                    continue
                if not nearby(outer[0].location) and not (kind=='a' and any(nearby(p.location) for p in outer)):
                    continue
                pts=[point(p) for p in outer]
                holes=[[point(n) for n in ring] for ring in item.inner_rings(outer)]
                if kind=='b':
                    emit(kind,tag('building'),tag('height',''),tag('building:levels',''),tag('name',''),pts,holes)
                else:
                    emit(kind,tag('name',''),pts,holes)
    print(counts)


if __name__=='__main__':
    main(*sys.argv[1:])
