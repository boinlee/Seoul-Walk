"""Convert a local .osm export to the offline Gwanghwamun walk.
© OpenStreetMap contributors, ODbL 1.0. The XML itself is not distributed.
"""
import sys, math, json
from pathlib import Path
from xml.etree import ElementTree

def convert(src):
    root = ElementTree.parse(src).getroot()
    nodes = {p.get("id"): (float(p.get("lon")), float(p.get("lat"))) for p in root.findall("node")}
    ways = [({t.get("k"): t.get("v") for t in w.findall("tag")},
             [nodes[p.get("ref")] for p in w.findall("nd")]) for w in root.findall("way")]
    gate = next(pts for tags, pts in ways if tags.get("name") == "광화문" and "building" in tags)
    lon, lat = [(min(v)+max(v))/2 for v in zip(*gate)]
    metres = 111319.49 * math.cos(math.radians(lat))
    def project(x,y):
        return [round((x-lon)*metres,2),round((lat-y)*111000,2)]
    roads, buildings, fences = [], [], []
    for tags, coords in ways:
        p=[project(*pt) for pt in coords]
        if "building" in tags and len(p)>3 and p[0]==p[-1]:
            try:
                h=float(tags.get("height",float(tags.get("building:levels", 2))*3.5))
            except ValueError:
                h=7
            buildings.append([tags.get("name",""),h,p[:-1]])
        elif tags.get("highway") and tags.get("area")!="yes":
            roads.append([tags["highway"],p])
        elif tags.get("barrier")=="wall" or tags.get("historic")=="citywalls":
            fences.append(p)
    return dict(source="© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright",
                origin=[lon,lat],bounds=[project(126.9742,37.5776),project(126.9807,37.57475)],
                buildings=buildings,roads=roads,walls=fences)

if __name__=="__main__":
    path=Path(__file__).resolve().parents[1]/"site/dist/assets/gwanghwamun.json"
    data=convert(sys.argv[1])
    path.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":")), encoding="utf-8")
    print(len(data["buildings"]),len(data["roads"]),len(data["walls"]),data["bounds"],data["buildings"][0])
