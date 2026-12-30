import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {decode,segments,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {tramView,tramDesk,tramFrame} from '../site/dist/districts/tramline.js';
import {currentPass,filePass,passes} from '../site/dist/districts/tramprint.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=read('courses'),{courses}=data;
const world=['5-2','6-2'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const route=id=>restoreRoute(courses,{from:1,id});
const walk=route('tramwalk'),back=route('tramwalkback');
assert.deepEqual(walk.points,back.points.slice().reverse());
assert.deepEqual(walk.points.at(-1),tramView.spot);
assert(walk.length>298&&walk.length<299);
assert.equal(restoreRoute(courses,{from:7,id:walk.id}),null);
for(const trip of [walk,back]){
  assert(onward(data,...trip.points[0]).some(p=>p.id===trip.id));
  const stops=wayStops(trip).map(s=>s.pin.title);
  assert.equal(stops.at(trip===walk?0:-1),tramDesk.name);
  assert(!stops.includes(tramView.name))
}
assert(wayStops(route('saemunan')).some(s=>s.pin.title===tramView.name));
let samples=0;
for(const s of segments(walk.points)){
  const near=world.filter(f=>f.x2>Math.min(s.x,s.x+s.dx)-2&&f.x1<Math.max(s.x,s.x+s.dx)+2
    &&f.z2>Math.min(s.z,s.z+s.dz)-2&&f.z1<Math.max(s.z,s.z+s.dz)+2);
  const roads=near.filter(f=>f.kind==='r').flatMap(f=>segments(f.p).map(e=>({e,w:f.width})));
  const count=Math.ceil(s.l/.09);
  for(let i=0;i<=count;i++){
    const x=s.x+i*s.dx/count,z=s.z+i*s.dz/count;
    assert(roads.some(({e,w})=>lineDistance(x,z,e)<=w/2),'outside road '+[x,z]);
    assert(!obstructed(near,x,z),'blocked '+[x,z]);samples++
  }
}
for(const spot of [tramDesk.spot,...[.76,2.92,3.65,4.71].map(u=>tramFrame(u,-3.165))]){
  assert(!obstructed(world,...spot),spot.join())
}
const d={collection:['기존 기록']},yes=()=>true,no=()=>false;
assert.deepEqual(passes({tramPasses:[null,{},2,{ink:4,stamped:true}]}),[]);
assert(!filePass(d,1,true,yes));assert(!filePass(d,3,false,yes));
assert(!filePass(d,1,false,no));assert.deepEqual(d,{collection:['기존 기록']});
for(const i of [2,0,1]){
  assert(filePass(d,i,false,yes));
  assert(!filePass(d,i,true,no));assert.equal(currentPass(d).stamped,false);
  assert(filePass(d,i,true,yes));assert(filePass(d,i,true,yes))
}
assert(!filePass(d,0,true,yes));assert(filePass(d,0,false,yes));
assert.equal(d.collection.length,7);assert.equal(passes(d).length,3);
assert.deepEqual(currentPass(d),{ink:0,stamped:true});
console.log('Tram 381',walk.length.toFixed(2),'m,',samples,'mapped and unobstructed samples. Ticket issuance, selection, stamping and rollback passed.')
