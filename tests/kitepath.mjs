import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
import {decode,segments,lineDistance,obstructed,slice} from '../site/dist/districts/geography.js';
import {kiteHouse,kiteWalk,postWalk,bridgeGuide,bridgeCue,crosswalk,posts,shadeTrees,benchSpot,counter,tethered,flowerBeds,launchPad} from '../site/dist/districts/kitepath.js';
import {plazaSpan} from '../site/dist/districts/wangwalk.js';
import {bankTrail} from '../site/dist/districts/jungnang-data.js';
import {wayStops} from '../site/dist/waystops.js';

const read=name=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+name+'.json',import.meta.url)));
const data=read('courses'),{courses}=data;
const route=id=>restoreRoute(courses,{from:8,id});
const city=(a,b)=>connect(courses,a,b);
const path=kiteWalk(false),station=postWalk(false);
assert.deepEqual([...path.points,...station.points.slice(1)],bankTrail.slice(11));
for(const r of [path,station]){
  assert.deepEqual(r,route(r.id));
  assert.deepEqual(r.points,route(r.id+'back').points.slice().reverse());
  assert.equal(restoreRoute(courses,{from:5,id:r.id}),null);
  for(const trip of [r,route(r.id+'back')])
    assert(onward(data,...trip.points[0]).some(q=>q.id===trip.id))
}
assert.deepEqual(onward(data,...station.points[0]).map(q=>q.id),['kitewalkback','postwalk']);
assert.deepEqual(path.points,route('airmail').points.slice(0,path.points.length));
for(const back of [false,true]){
  const suffix=back?'back':'';
  for(const trip of [kiteWalk(back),route('airmail'+suffix),route('jungnang'+suffix),city(...back?[8,5]:[5,8]),city(...back?[9,7]:[7,9])]){
    const steps=trip.points.map((_,i)=>i).filter(i=>bridgeGuide(trip,i));
    assert.equal(steps.length,path.points.length-1);
    const span=bridgeGuide(trip,steps[0]);
    assert.equal(span.back,back);
    assert(!bridgeGuide(trip,span.start));assert(!bridgeGuide(trip,span.end+1));
    assert.deepEqual(trip.points.slice(span.start,span.end+1),kiteWalk(back).points);
    const i=span.start+(back?2:6);
    assert.equal(bridgeCue(trip,i,trip.remaining[i-1]),(back?'건너서 왼쪽':'성수 연 공방 방면')+' · 53 m');
    assert(steps.every(i=>!plazaSpan(trip,i)));
    if(!trip.grove)assert(trip.points.some((_,i)=>plazaSpan(trip,i)));
    const stop=wayStops(trip).find(q=>q.pin.title===kiteHouse.name);
    assert(stop&&stop.gap<.01&&stop.step<=span.end&&stop.step>span.start)
  }
}
const altered=structuredClone(path);altered.points[2][0]-=1;
assert(!bridgeGuide(altered,4));
const features=['12-3','12-4'].flatMap(id=>decode(read(id)));
const stripe=features.find(f=>f.id===196818&&f.kind==='r');
assert.deepEqual(stripe.p,crosswalk.slice().reverse());
assert(Math.abs(stripe.lines[0].l-53)<.02);
const roads=features.filter(f=>f.kind==='r');
let gap=Infinity,checks=0;
for(const [x,z] of [...shadeTrees,benchSpot,...posts,counter,...tethered,...flowerBeds,launchPad]){
  assert(!obstructed(slice(features,x-1,z-1,2),x,z));
  for(const f of roads)for(const s of f.lines)
    gap=Math.min(gap,lineDistance(x,z,s)-f.width/2)
}
assert(gap>1.3,gap);
for(const r of [path,station])for(const s of segments(r.points)){
  const nearby=slice(features,Math.min(s.x,s.x+s.dx)-1,Math.min(s.z,s.z+s.dz)-1,s.l+2);
  const n=Math.ceil(s.l/.1);
  for(let i=0;i<=n;i++){
    const x=s.x+s.dx*i/n,z=s.z+s.dz*i/n;
    assert(!obstructed(nearby,x,z),r.id+' '+x+','+z);checks++
  }
}
console.log('PASS',path.length.toFixed(2),station.length.toFixed(2),'m, 10 crossing directions,',checks,'samples, minimum road clearance',gap.toFixed(2),'m');
