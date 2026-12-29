"""Validate paths against the rounded game footprints, including river crossings."""
from functools import lru_cache
import json
from shapely import Polygon, LineString, STRtree, union_all, box
from pack_seoul import SIZE, OUTPUT, cells

def decode(flat):
    x=z=0
    for dx,dz in zip(flat[::2],flat[1::2]):
        x+=dx;z+=dz
        yield (x/10,z/10)

@lru_cache(maxsize=90)
def obstacles(i,j):
    shapes,water,decks=[],[],[]
    for kind,key,*row in json.loads((OUTPUT/f'{i}-{j}.json').read_text()):
        if kind in ('b','a'):
            if kind=='b' and row[2] in ('광화문','남산서울타워'):continue
            if len(row[-2])<6:continue
            p=Polygon(list(decode(row[-2])),[list(decode(h)) for h in row[-1] if len(h)>=6]).buffer(0)
            (water if kind=='a' else shapes).append(p)
        elif kind=='r' and row[3] and len(row[-1])>2:
            decks.append(LineString(list(decode(row[-1]))).buffer(row[2]/20))
        elif kind=='w':
            shapes.append(LineString(list(decode(row[-1]))).buffer(.68))
    if water:shapes.append(union_all(water).difference(union_all(decks)))
    for x in (-17.7,-5.5,5.5,17.7):
        r=3.65 if abs(x)>10 else 2.65
        shapes.append(box(6786+x-r,1557,6786+x+r,1567))
    return STRtree(shapes)

def clear(segment,margin=.24):
    l,t,r,b=segment.bounds
    return all(not len(obstacles(i,j).query(segment,predicate='dwithin',distance=margin)) for i,j in cells((l-margin,t-margin,r+margin,b+margin)))

if __name__=='__main__':
    data=json.loads((OUTPUT/'courses.json').read_text())
    for a,b,length,line in data['courses']:
        pts=list(decode(line))
        hits=[(x,z) for x,z in zip(pts,pts[1:]) if not clear(LineString((x,z)),.12)]
        print(a,b,length,len(hits),hits[:2])
        if hits:raise AssertionError('impassable section')
