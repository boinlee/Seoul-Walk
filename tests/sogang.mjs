import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {decode,obstructed,lineDistance,segments,unpack} from '../site/dist/districts/geography.js';
import {picnicVendors,flight,flightStart,iceShop,iceStart,northEnd,byWater,spanPosts} from '../site/dist/districts/sogang.js';
import {signMakers} from '../site/dist/districts/bangsan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {riverShop} from '../site/dist/districts/sogangshop.js';
import {picnicWalk} from '../site/dist/districts/yeouido.js';
import {southDocks} from '../site/dist/districts/cyclepath.js';

const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=load('courses'),{courses}=data;
const city=connect(courses,7,6),old=unpack(courses.find(([a,b])=>a===7&&b===6)[3]);
const route=(id,from=6)=>restoreRoute(courses,{from,id});
const fields=['1-6','2-6','2-5'].flatMap(id=>[...decode(load(id)),...marketLayer(id)]);
const names=r=>wayStops(r).map(s=>s.pin.title);
const wing=route('wingwalk'),mapo=route('mapowalk',7);
assert.deepEqual(city.points,old);
assert.equal(route('mapowalk'),null);assert.equal(route('wingwalk',7),null);
assert.equal(restoreRoute([],{id:'wingwalk',from:6}),null);
assert.deepEqual(mapo.points.at(-1),wing.points[0]);
assert.deepEqual(onward(data,...northEnd).map(r=>r.id),['mapowalkback','wingwalk']);
assert.equal(wing.points.at(-1),southDocks[0].door);
const path=segments(city.points);
for(const p of [...mapo.points,...wing.points.slice(0,-1)])assert(path.some(s=>lineDistance(...p,s)<.002),String(p));
assert.deepEqual(names(city),['상수 노을 레코드','강바람 다실','서강대교',flight.name,iceShop.title,
  picnicVendors[0].title,'여의도 물빛무대',picnicVendors[1].title]);
assert.deepEqual(names(connect(courses,6,7)),names(city).reverse());
assert.deepEqual(names(wing),['서강대교',flight.name,iceShop.title]);
assert.deepEqual(names(route('sogangpark')),names(city).slice(4));
assert(!signMakers.some(m=>m.key===flightStart[0]));
assert.equal(flightStart[0],flight.key);
const bridge=fields.find(f=>f.crossing?.name==='서강대교');
let samples=0;
for(let m=0;m<=619;m+=.5){
  const center=byWater(m);
  assert(bridge.lines.some(l=>lineDistance(...center,l)<.001));
  for(const d of [-.5,0,.5]){
    assert(!obstructed(fields,...byWater(m,d)));samples++
  }
  if(m<598.5||m>609)for(const d of [-1.05,1.05])assert(obstructed(fields,...byWater(m,d)))
}
for(const {at:[x,z],angle} of spanPosts){
  assert(bridge.lines.some(l=>lineDistance(x,z,l)<.01));
  for(const d of [-1.05,1.05]){
    assert(obstructed(fields,x+d*Math.cos(angle),z-d*Math.sin(angle)),[x,z]+' is an open junction')
  }
}
for(const d of [-1.05,1.05])assert(!obstructed(fields,...byWater(604,d)));
const stalls=[],signs=[];
const kit=new Proxy({stalls,awnings:[],rainSources:[],sign:t=>signs.push(t)},{get:(o,k)=>o[k]??(()=>{})});
for(let x=1968;x<=2544;x+=48)for(let z=6240;z<=6528;z+=48){
  const owns=(u,v)=>u>=x&&u<x+48&&v>=z&&v<z+48;
  riverShop(kit,owns,[]);picnicWalk(kit,owns,x,z)
}
assert.equal(stalls.length,3);assert(signs.includes(iceShop.title));
const wall=fields.find(f=>f.kind==='b'&&f.id===15657900);
assert(segments(wall.p,true).some(s=>lineDistance(...iceShop.at(0,0),s)<.001));
assert(!obstructed(fields,...iceStart.slice(2,4)));
for(const v of [...picnicVendors,iceShop]){
  const matching=stalls.filter(t=>t.title===v.title);
  assert.equal(matching.length,1);
  assert.deepEqual([matching[0].x,matching[0].z],v.door);
  for(const point of [v.door,v.at(v.walker??.975,2.133)])assert(!obstructed(fields,...point),v.title)
}
console.log('PASS',samples,'bridge samples,',spanPosts.length,'light spans, prior map alignment, eight stops and three park counters')
