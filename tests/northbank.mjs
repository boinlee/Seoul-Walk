import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {rideWay,rackHit,cycleClear,clearCyclePath,docks,southDocks} from '../site/dist/districts/cyclepath.js';
import {northLane,northSegments,northBridges,northDocks,northLength,northStop,belowDeck,nearbyDeck,beneath} from '../site/dist/districts/northbank.js';
import {decode,slice,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {restoreRoute,connect} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const tiles=new Map();
function tile(x,z){
  const id=Math.floor(x/1024)+'-'+Math.floor(z/1024);
  if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
  return tiles.get(id)
}
const blocks=new Map();
function near(x,z){
  const u=Math.floor(x/64)*64,v=Math.floor(z/64)*64,key=u+'/'+v;
  if(!blocks.has(key))blocks.set(key,slice(tile(x,z),u,v,64));
  return blocks.get(key)
}
const clear=(x,z)=>!obstructed(near(x,z),x,z);
const source=tile(...northLane[0]).find(f=>f.id===59359&&f.kind==='r');
assert.equal(source.name,'한강북자전거길');
assert.deepEqual(source.p.slice(39,107),northLane);
assert(Math.abs(northLength-4445.96)<.01);
assert.equal(docks.length,7);
let samples=0;
for(const {x,z,l,dx,dz} of northSegments){
  for(let i=0;i<=Math.ceil(l/.12);i++){
    const f=i/Math.ceil(l/.12);
    for(const offset of [-.54,0,.54]){
      const a=x+f*dx-dz/l*offset,b=z+f*dz+dx/l*offset;
      assert(clear(a,b),'lane blocked '+[a,b]);
      assert(cycleClear(a,b));samples++
    }
  }
}
for(const b of northBridges){
  const {x,z,w,road}=b;
  assert.equal(nearbyDeck(x,z),b);assert(beneath(b,x,z));
  assert(!beneath(b,x+(w+.1)*b.c,z-(w+.1)*b.s));
  assert(!beneath(b,x+39.01*b.s,z+39.01*b.c));
  const spans=tile(x,z).filter(f=>f.bridge&&f.name===road&&f.lines.some(s=>lineDistance(x,z,s)<w));
  assert.deepEqual(spans.map(f=>f.id).sort((a,b)=>a-b),road==='동일로'?[59614,211860]:[832,4999,57944],road);
  for(const p of b.piers){
    assert(belowDeck(p.x,p.z));assert(!clear(p.x,p.z));assert(clear(...clearCyclePath(p.x,p.z)));
    assert(!near(p.x,p.z).some(f=>f.kind==='r'&&!f.bridge&&f.lines.some(s=>lineDistance(p.x,p.z,s)<f.width/2+1.28)),road)
  }
}
let trips=0;
for(const d of northDocks){
  assert.equal(docks[d.id],d);assert(!clear(d.x,d.z));assert(rackHit(d.x,d.z)===d);
  assert.deepEqual(clearCyclePath(d.x,d.z),d.door);
  const [u,v]=northLane[d.index];
  assert(clear(...d.start.slice(2,4)));assert(clear(...d.door));
  for(let j=0;j<=60;j++)assert(clear(u+(d.door[0]-u)*j/60,v+(d.door[1]-v)*j/60));
  for(const s of southDocks){
    assert.equal(rideWay(s.id,d.id),null);assert.equal(rideWay(d.id,s.id),null)
  }
  for(const e of northDocks){
    const trip=rideWay(d.id,e.id);
    if(e===d){assert.equal(trip,null);continue}
    trips++;
    assert.equal(trip.length,trip.remaining[0]);assert.equal(trip.from,d.district);assert.equal(trip.to,e.district);
    assert.deepEqual(trip.points,rideWay(e.id,d.id).points.slice().reverse());
    assert.deepEqual(restoreRoute([],{from:d.district,id:trip.id}),trip);
    assert.equal(restoreRoute([],{from:6,id:trip.id}),null);
    assert(Math.abs(trip.length-Math.abs(d.metres-e.metres)-4.6)<.001)
  }
}
assert.equal(trips,12);
const {courses}=read('courses');
for(const route of [connect(courses,7,9),connect(courses,9,7),...['hanwalk','hanwalkback','otterwalk','otterwalkback','eastramble','eastrambleback'].map(id=>restoreRoute(courses,{id,from:id==='eastramble'?8:9}))]){
  const pins=wayStops(route).filter(q=>q.pin===northStop);
  assert.equal(pins.length,1,route.id);assert(pins[0].gap<9.2)
}
console.log('PASS',trips,'north bank rides, 8 walking approaches, 12 piers,',samples,'clear lane samples')
