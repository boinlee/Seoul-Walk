import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {marketLayer,shopExit} from '../site/dist/districts/marketplots.js';
import {decode,obstructed,slice,lineDistance,segments} from '../site/dist/districts/geography.js';
import {inletSpan} from '../site/dist/districts/inletfront.js';
import {inletRows} from '../site/dist/districts/inletshops-data.js';
import {spans,onInlet,inletName,inletSpace,inletVendors} from '../site/dist/districts/inletwalk.js';
import {restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const features=new Map(),lots=new Map();
for(const key of ['13-6','13-5','14-5','16-6']){
  for(const f of [...decode(read(key)),...marketLayer(key)]){
    features.set(f.kind+f.id,f);
    if(f.booth?.inlet)lots.set(f.id,f)
  }
}
const all=[...features.values()];
assert.equal(lots.size,99);
assert.equal(new Set(inletRows.map((r,i)=>inletName(i).title)).size,lots.size);
for(const f of lots.values()){
  const b=f.booth,area=slice(all,b.x-12,b.z-12,24);
  assert(!b.east&&!b.creek&&!b.ahyeon&&!b.mapo);
  assert(obstructed(area,f.cx,f.cz));
  assert(!obstructed(area,...shopExit(f)),'exit '+b.metres);
  for(const [x,z] of f.p){
    assert(!obstructed(area.filter(q=>q!==f),x,z));
    assert(!area.some(q=>q.kind==='r'&&q.lines.some(s=>lineDistance(x,z,s)<q.width/2)))
  }
}
const {courses}=read('courses');
const items=new Set();
for(const t of inletVendors){
  for(const [item] of t.dialog.slice(3))items.add(item);
  for(const p of [t.door,t.spawn,t.at(.975,2.133),t.at(0,8.03)]){
    assert(inletSpace(...p));
    assert(!obstructed(all,...p),t.title+' '+p)
  }
  for(const back of ['', 'back']){
    const trip=restoreRoute(courses,{id:(t.zone?'jaybank':'ttukwalk')+back,from:8});
    const candidates=wayStops(trip).filter(s=>s.pin.title===t.title);
    assert.equal(candidates.length,1);assert(candidates[0].gap<11)
  }
}
assert.equal(items.size,6);
for(const [i,t] of spans.entries()){
  const f=features.get('r'+t.id),edge=f.lines.find(s=>inletSpan(f,s)===t);
  assert(edge&&onInlet(t.x+t.dx/2,t.z+t.dz/2)===t);
  const forward=restoreRoute(courses,{from:8,id:i?'jaybank':'ttukwalk'});
  for(const r of [forward,restoreRoute(courses,{from:8,id:forward.id+'back'})]){
    const p=segments(r.points).find(s=>lineDistance(t.x+t.dx*.34,t.z+t.dz*.34,s)<.12);
    assert(p);
    // Positive local z points at the observer, opposite the walker's motion.
    const front=p.dx*Math.sin(t.angle)+p.dz*Math.cos(t.angle)<0;
    assert.equal(t.signs[front?0:1],r.title.replace(' 대여소',''))
  }
}
console.log('PASS 99 distinct signs and shop exits, 3 pose areas, 6 gifts, 4 bridge directions')
