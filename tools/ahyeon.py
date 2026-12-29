"""Game houses, salons and studios on unused space off the Hongdae walk.
Use the existing road, building, water, park and transit exclusion zones.
"""
import json
from songpa import places, root

if __name__=='__main__':
    rows=list(places((7,1),range(3,6),range(2,4),2454,185,8.58))
    data='// tools/ahyeon.py · fictional scenery on © OpenStreetMap contributor data · ODbL 1.0\n'
    data+='export const ahyeonRows=[\n'+',\n'.join('  '+json.dumps(r,separators=(',',':')) for r in rows)+'\n];\n'
    (root/'ahyeon-data.js').write_text(data)
    print(len(rows),'west-side plots')
