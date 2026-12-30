import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {decode,segments,slice,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {eveningVendors,carts,cartExit,marketSpace} from '../site/dist/districts/sunsetmarket.js';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses'),route=connect(courses,8,9);
const data=['15-5','15-6','16-5','16-6'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const names=eveningVendors.map(v=>v.title);
assert.equal(names.length,3);
for(const trip of [route,restoreRoute(courses,{id:'aquariumback',from:8}),connect(courses,7,9)]){
  const titles=wayStops(trip).map(s=>s.pin.title).filter(n=>names.includes(n));
  assert.deepEqual(titles,trip.id==='aquariumback'?[...names].reverse():names)
}
let checks=0;
for(const t of carts){
  const near=slice(data,t.x-18,t.z-18,36);
  const free=([x,z])=>assert(!obstructed(near,x,z),t.title+' at '+[x,z]);
  const walk=segments(route.points).find(s=>s.offset<=t.metres&&t.metres<=s.offset+s.l);
  const r=(t.metres-walk.offset)/walk.l;
  const point=[walk.x+walk.dx*r,walk.z+walk.dz*r];
  assert(Math.hypot(...point.map((v,j)=>v-t.spawn[j]))<7);
  assert.deepEqual(cartExit(...point),point);assert(marketSpace(t.x,t.z));
  assert.notDeepEqual(cartExit(t.x,t.z),[t.x,t.z]);
  free(cartExit(t.x,t.z));free(t.door);free(t.spawn);
  for(let i=-8;i<=8;i++)for(let j=-4;j<=4;j++){
    const q=t.at(i*.29,j*.26);free(q);checks++;
    assert(!near.some(f=>f.kind==='r'&&f.lines.some(s=>lineDistance(...q,s)<f.width/2)),t.title)
  }
  if(t.key){
    assert.deepEqual(t.spawn,cartExit(...t.spawn));
    for(let i=0;i<=100;i++)free(point.map((v,j)=>v+(t.door[j]-v)*i/100))
  }
}
console.log('PASS',carts.length,'carts,',checks,'road checks, three vendors, photo positions and recovery')
