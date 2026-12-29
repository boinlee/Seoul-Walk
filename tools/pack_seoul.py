"""Tile the Seoul extract for bounded memory use on phones. Units are decimetres.
One feature crossing tile edges may be listed twice, keyed by stable source index.
"""
import sys, json, math, re
from collections import Counter
from pathlib import Path
from functools import lru_cache

from shapely.geometry import LineString, Polygon, box
from shapely import get_parts, make_valid
from extract_seoul import WIDTH, DEPTH, ORIGIN, METRES

SIZE=1024
COLS,ROWS=WIDTH//SIZE,DEPTH//SIZE
OUTPUT=Path(__file__).resolve().parents[1]/'site/dist/assets/seoul'
osm_credit='© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright'
MAJOR={'motorway','motorway_link','primary','primary_link','trunk','trunk_link','secondary','secondary_link','tertiary','tertiary_link'}
PATH={'footway','steps','pedestrian','path','track','bridleway','cycleway'}
def number(x,fallback=0):
    m=re.match(r'\d+(?:\.\d+)?', x)
    return float(m.group()) if m else fallback

def style(kind,lanes):
    if kind in MAJOR:
        return 0, min(22, max(5.5,number(lanes,3 if kind in ('primary','motorway','trunk') else 2)*3.22))
    if kind in PATH:
        return (3 if kind=='cycleway' else 4 if kind=='steps' else 2),{'pedestrian':4.7,'footway':2.1,'track':3.1,'cycleway':2.45,'steps':2.7}.get(kind,1.77)
    return 1,{'service':3.45,'living_street':4.3,'unclassified':5.8}.get(kind,5.2)

def quantize(pts,x=0,z=0):
    out=[]
    for a,b in pts:
        u,v=round(a*10),round(b*10)
        if not out or u!=x or v!=z:
            out.extend((u-x,v-z))
        x,z=u,v
    return out

def cells(bounds):
    l,t,r,b=bounds
    for i in range(max(0,int(l//SIZE)),min(COLS,1+int(r//SIZE))):
        for j in range(max(0,int(t//SIZE)),min(ROWS,1+int(b//SIZE))):
            yield i,j

@lru_cache(maxsize=None)
def boundary(i,j):
    return box(i*SIZE,j*SIZE,(i+1)*SIZE,(j+1)*SIZE)

def write(p,data):
    p.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')

def main(source):
    grid={(i,j):[] for i in range(COLS) for j in range(ROWS)}
    count=Counter()
    guide=[]
    def record(k,key,geom,*fields):
        if geom.is_empty:return
        for cell in cells(geom.bounds):
            i,j=cell
            grid[cell].append([k,key,*fields])
        count[k]+=1
    for key,line in enumerate(open(source,encoding='utf-8')):
        kind,*data=json.loads(line)
        if kind in ('r','w','s'):
            pts=data[-1]
            if len(pts)<2:continue
            geom=LineString(pts).simplify(.36)
            if geom.length<.35 or not any(True for _ in cells(geom.bounds)):continue
            if kind=='r':
                typ,name,bridge,_,lanes,_=data
                cat,width=style(typ,lanes)
                if (typ in MAJOR and 'link' not in typ) or (bridge and geom.length>70):
                    guide.append([0,quantize(geom.simplify(8).coords)])
                record(kind,key,geom,cat,name[:28],round(width*10),int(bridge),quantize(geom.coords))
            elif kind=='s':
                if data[0]=='river' and data[1]!='청계천':continue
                record(kind,key,geom,5,data[1],100 if data[1]=='청계천' else 34,0,quantize(geom.coords))
            else:record(kind,key,geom,6,'',8,0,quantize(geom.coords))
            continue
        coords,holes=data[-2:]
        if len(coords)<4:continue
        geom=Polygon(coords,holes)
        if geom.area<5 or not list(cells(geom.bounds)):continue
        if not geom.is_valid:geom=make_valid(geom)
        geom=geom.simplify(.24 if kind=='b' else .79)
        if kind=='b':
            cat,hs,ls,name=data[:4]
            height=number(hs,number(ls)*3.35)
            tag=1 if cat in ('apartments','office','commercial','hotel','retail','mall') else 2 if cat in ('industrial','warehouse','factory') else 3 if cat in ('temple','shrine','historic','palace') else 0
            for sub,g in enumerate(get_parts(geom)):
                if g.geom_type!='Polygon' or g.area<7:continue
                h=height or min(32 if tag==1 else 18, (3.4*(1+key%2) if g.area<105 else 5+math.sqrt(g.area)*.31+(key%3)*2))
                p=quantize(g.exterior.coords[:-1])
                if len(p)<6:continue
                # Leave residential addresses and private names out of the shipped data.
                title=name[:24] if (tag or cat in ('public','museum','train_station','civic') or name in ('광화문','흥례문','근정전','N서울타워','남산서울타워','롯데월드타워')) else ''
                record(kind,key*100+sub,g,round(max(2,min(560,h))*10),tag,title,p,[quantize(q.coords[:-1]) for q in g.interiors if Polygon(q).area>15])
        elif kind in ('a','p'):
            if geom.area>5000:
                for g in get_parts(geom.simplify(7)):
                    if g.geom_type=='Polygon':guide.append([1 if kind=='a' else 2,quantize(g.exterior.coords)])
            for i,j in cells(geom.bounds):
                part=geom.intersection(boundary(i,j))
                for g in get_parts(part):
                    if g.geom_type!='Polygon' or g.area<5:continue
                    poly=quantize(g.exterior.coords[:-1])
                    if len(poly)<6:continue
                    uid=(i*ROWS+j)*1000000+len(grid[i,j])
                    grid[i,j].append([kind,uid,poly,[quantize(q.coords[:-1]) for q in g.interiors if Polygon(q).area>10]])
                    count[kind]+=1
    OUTPUT.mkdir(exist_ok=True,parents=True)
    for (i,j),items in grid.items():
        write(OUTPUT/f'{i}-{j}.json',items)
    write(OUTPUT/'overview.json',dict(attribution=osm_credit,origin=ORIGIN,metres=METRES,extent=[WIDTH,DEPTH],tile=SIZE,counts=count,lines=guide))
    print(count)

if __name__=='__main__':main(sys.argv[1])
