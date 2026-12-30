import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
import {decode,segments,obstructed,slice,unpack} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {filmWalk,filmLots,filmStarts,filmStops,carousel,orbit,showTime} from '../site/dist/districts/filmwalk.js';
import {filmWalls} from '../site/dist/districts/filmfront.js';
import {installationAt,exitDisplay,keepClear} from '../site/dist/districts/transfer.js';
import {wayStops} from '../site/dist/waystops.js';

const read=name=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+name+'.json',import.meta.url)));
const data=read('courses'),{courses}=data;
const walk=restoreRoute(courses,{from:7,id:'cinemawalk'}),back=restoreRoute(courses,{from:1,id:'cinemawalkback'});
assert.equal(filmWalk([],'cinemawalk',7,unpack),null);
assert.equal(restoreRoute(courses,{from:1,id:walk.id}),null);
assert.equal(restoreRoute(courses,{from:7,id:back.id}),null);
assert.deepEqual(walk.points,[...back.points].reverse());
const all=connect(courses,7,1),first=all.points.findIndex(p=>p.join()===walk.points[0].join());
assert(first>0);assert.deepEqual(all.points.slice(first,first+walk.points.length),walk.points);
assert.deepEqual(onward(data,...walk.points.at(-1)).map(w=>w.id),['donuimun','tramwalk',back.id]);
assert.deepEqual(onward(data,...back.points.at(-1)).map(w=>w.id),[walk.id,'lanternwalkback']);
for(const [i,trip] of [walk,back,connect(courses,7,9),connect(courses,9,7)].entries()){
  const names=wayStops(trip).map(s=>s.pin.title).filter(n=>filmStops.includes(n));
  assert.deepEqual(names,i%2?[...filmStops].reverse():filmStops)
}
const features=['5-2','6-2','5-1','6-1'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const walls=new Set(),shops=new Set();
for(const [id,x,z,names,stock] of filmWalls){
  const f=features.find(v=>v.kind==='b'&&v.id===id);
  assert(f&&!f.metro,id);
  const wall=segments(f.p,true).find(s=>s.x===x&&s.z===z),titles=names.split('|');
  assert(wall&&wall.l/titles.length>4.4,id);
  assert(!walls.has([id,x,z].join()));walls.add([id,x,z].join());
  assert.equal(stock.split(' ').length,titles.length);
  for(const n of titles){assert(!shops.has(n),n);shops.add(n)}
}
let samples=0;
for(const s of segments(walk.points)){
  const area=slice(features,Math.min(s.x,s.x+s.dx)-1,Math.min(s.z,s.z+s.dz)-1,s.l+2),n=Math.ceil(s.l/.12);
  for(let i=0;i<=n;i++){
    const x=s.x+i*s.dx/n,z=s.z+i*s.dz/n;
    assert(!obstructed(area,x,z),x+','+z);samples++
  }
}
const clear=([x,z])=>assert(!obstructed(slice(features,x-1,z-1,2),x,z),x+','+z);
for(const e of filmLots){
  clear(e.spot);assert(keepClear(...e.target));clear(exitDisplay(...e.target));
  if(filmStops.includes(e.name))assert(keepClear(...e.spot));
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    const p=e.at(e.span*.99*Math.cos(a),e.depth*.99*Math.sin(a));
    assert.equal(installationAt(...p),e);clear(exitDisplay(...p));
    if(e!==carousel)assert.equal(installationAt(...e.at(.99*e.span,.99*e.depth)),e)
  }
  if(e.door)clear(e.door)
}
for(const start of filmStarts.flat().filter(x=>x.length>2))clear(start.slice(2));
const show={since:15,offset:3,paused:true};
assert.deepEqual(orbit(showTime(15,show)),orbit(showTime(100,show)));
show.paused=false;assert.equal(showTime(18,show),6);
console.log('PASS',walk.length.toFixed(1),'m,',samples,'samples,',walls.size,'walls,',shops.size,'shops, 5 exhibits')
