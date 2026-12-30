// Studios, free starts and the concert share the same packaged Seoul map.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {marketLayer,shopExit} from '../site/dist/districts/marketplots.js';
import {ahyeonRows} from '../site/dist/districts/ahyeon-data.js';
import {studioDoor,westFrontage} from '../site/dist/districts/ahyeon.js';
import {stage,stands,clearStage} from '../site/dist/districts/redplots.js';
import {decode,unpack,segments,lineDistance,obstructed,slice,inRing} from '../site/dist/districts/geography.js';
const read=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const cells=new Map();
for(const tile of ['2-3','3-2','3-3','4-2','4-3','5-2','5-3']){
  for(const f of [...decode(read(tile)),...marketLayer(tile)])cells.set(f.kind+f.id,f)
}
const world=[...cells.values()],plots=world.filter(f=>f.booth?.ahyeon);
assert.equal(plots.length,ahyeonRows.length);
const path=segments(unpack(read('courses').courses.find(c=>c[0]===7&&c[1]===1)[3]));
const distance=(x,z)=>Math.min(...path.map(s=>lineDistance(x,z,s)));
// Check the last turn into the pedestrian lane against the actual wall.
const corner=cells.get('b2235300');
const front=segments(corner.p,true).find(s=>s.x===2336.7&&s.z===3734.9);
assert(front&&front.l>5.16&&corner.h>=6.5);
for(let i=0;i<=10;i++){
  const x=front.x+front.dx*i/10-.72*front.dz/front.l;
  const z=front.z+front.dz*i/10+.72*front.dx/front.l;
  assert(!obstructed(world,x,z));assert(distance(x,z)>1.2)
}
const stalls=[],signs=new Set();
const k=new Proxy({stalls,awnings:[],rainSources:[],sign:title=>signs.add(title)},{get:(p,key)=>p[key]||(()=>{})});
for(const f of plots){
  const close=slice(world,f.cx-12,f.cz-12,24);
  assert(obstructed(close,f.cx,f.cz));assert(!obstructed(close,...shopExit(f)));
  for(const [x,z] of f.p)assert(!obstructed(close.filter(g=>g!==f),x,z));
  westFrontage(k,f);
  const door=studioDoor(f);
  if(door){
    assert(distance(...door)<4.6);assert(!obstructed(close,...door))
  }
}
assert.deepEqual(stalls.map(s=>s.title),['배꽃 리본 가게','북아현 그림방']);
const island=cells.get('r157147');
assert.deepEqual(island.p[0],island.p.at(-1));
for(const [a,b,angle,w,d] of [stage,...stands]){
  const exit=clearStage(a,b);
  assert.deepEqual(clearStage(...exit),exit);assert(!obstructed(world,...exit));
  const c=Math.cos(angle),s=Math.sin(angle);
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    const x=a+i*w*c/10+j*d*s/10,z=b-i*w*s/10+j*d*c/10;
    assert(inRing(x,z,island.p));assert(!obstructed(world,x,z));
    assert(distance(x,z)>2.18)
  }
}
for(const p of [[2331.26,3734.12],[4048.62,3465.47],[4985.46,3012.29]]){
  assert(distance(...p)<.07);assert(!obstructed(world,...p));assert.deepEqual(clearStage(...p),p)
}
assert(k.rainSources.length>0&&k.rainSources.every(row=>row.length===7&&row.every(Number.isFinite)));
console.log('PASS',plots.length,'plots,',stalls.length,'vendors,',signs.size,'signs, 3 starts,',stands.length,'stands and stage inside Red Road')
