import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
import {decode,segments,lineDistance,obstructed,slice,unpack} from '../site/dist/districts/geography.js';
import {mailWalk,ttukseom,airfield,flight,displays,mailStops,mailStarts} from '../site/dist/districts/airmail.js';
import {facades} from '../site/dist/districts/ttukseom.js';
import {installationAt,exitDisplay,keepClear} from '../site/dist/districts/transfer.js';
import {wayStops} from '../site/dist/waystops.js';

const read=name=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+name+'.json',import.meta.url)));
const data=read('courses'),{courses}=data;
const route=id=>restoreRoute(courses,{from:8,id});
const whole=connect(courses,5,8),lines=segments(whole.points);
const row=route('airmail'),short=route('railwalk');
assert.equal(mailWalk([],'airmail',unpack),null);
assert.deepEqual(row.points,whole.points.slice(-row.points.length));
assert.deepEqual(short.points.slice(1),whole.points.slice(1-short.points.length));
assert.deepEqual(short.points[0],ttukseom);
assert(Math.min(...lines.map(s=>lineDistance(...ttukseom,s)))<.055);
assert.deepEqual(onward(data,...ttukseom).map(w=>w.id),['forest','jungnangback','railwalk','postwalkback','railframes']);
assert.deepEqual(onward(data,...data.points[8]).filter(w=>w.grove).map(w=>w.id),['railwalkback','airmailback','yeonmu','eastramble','stationwalk','railframesback']);
for(const walk of [row,short]){
  assert.deepEqual(walk.points,route(walk.id+'back').points.slice().reverse());
  assert.equal(restoreRoute(courses,{id:walk.id,from:5}),null);
  assert(onward(data,...walk.points[0]).some(w=>w.id===walk.id))
}
for(const [i,trip] of [row,route('airmailback'),connect(courses,7,9),connect(courses,9,7)].entries()){
  const order=wayStops(trip).map(s=>s.pin.title).filter(t=>mailStops.includes(t));
  assert.deepEqual(order,i%2?[...mailStops].reverse():mailStops)
}
const features=['12-3','12-4','13-4','13-5'].flatMap(id=>decode(read(id)));
const inventory=new Set(),walls=new Set();
for(const [id,x,z,names] of facades){
  const f=features.find(f=>f.id===id&&f.kind==='b');
  assert(f&&!f.metro,id);
  const side=segments(f.p,true).find(s=>s.x===x&&s.z===z);
  const titles=names.split('|');
  assert(side&&side.l/titles.length>4.4,id);
  assert(!walls.has([id,x,z].join()));walls.add([id,x,z].join());
  for(const n of titles){assert(!inventory.has(n),n);inventory.add(n)}
}
let checks=0;
for(const path of [row,short]){
  for(const s of segments(path.points)){
    const n=Math.ceil(s.l/.12),area=slice(features,Math.min(s.x,s.x+s.dx)-1,Math.min(s.z,s.z+s.dz)-1,s.l+2);
    for(let i=0;i<=n;i++){
      const x=s.x+i*s.dx/n,z=s.z+i*s.dz/n;
      assert(!obstructed(area,x,z),path.id+' '+x+','+z);checks++
    }
  }
}
const clear=([x,z])=>assert(!obstructed(slice(features,x-1,z-1,2),x,z),x+','+z);
for(const e of displays){
  assert.equal(installationAt(...e.target),e);assert(keepClear(...e.spot));
  clear(e.spot);clear(exitDisplay(...e.target));
  for(const u of [-1,0,1])for(const v of [-1,0,1]){
    const p=e.at(e.span*u*.99,e.depth*v*.99);
    assert.equal(installationAt(...p),e);
    clear(exitDisplay(...p))
  }
  if(e.door)clear(e.door)
}
for(const start of mailStarts.filter(s=>s.length>2))clear(start.slice(2));
clear(airfield.approach);
const up={f:0,up:true,since:12};
assert.equal(flight(11,up).h,0);
for(const t of [12,13.8,14.3,16,24]){
  const current=flight(t,up),down={f:current.f,up:false,since:t};
  assert.deepEqual(current,flight(t,down));
  assert.equal(flight(t+4,down).h,0)
}
assert(flight(20,up).h>70);
console.log('PASS',row.length.toFixed(1),short.length.toFixed(1),'m,',checks,'samples,',walls.size,'walls,',inventory.size,'storefronts,',displays.length,'installations')
