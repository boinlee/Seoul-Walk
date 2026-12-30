import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {streets,vehiclePose,visibleRoads,boardAt,callsAlongRiver,laterStops} from '../site/dist/districts/busway.js';
import {decode,slice,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {indexTransit} from '../site/dist/districts/transit.js';
const read=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const map=new Map(),transit=indexTransit(read('transit'));
for(let u=15;u<=17;u++)for(let v=5;v<=8;v++){
  const k=u+'-'+v;
  for(const f of [...decode(read(k)),...marketLayer(k)])map.set(f.kind+f.id,f)
}
const features=[...map.values()];
const trips=[];
let samples=0;
for(const stop of callsAlongRiver){
  const {x,z,road,start,exit}=stop;
  const pin=transit(x-8,z-8,16).find(q=>q.type===0&&q.x===x&&q.z===z);
  assert(pin);assert.equal(boardAt(pin),start?stop:undefined);
  assert.equal(visibleRoads(x,z,39).has(road),true);
  const local=slice(features,x-17,z-17,34);
  assert(!obstructed(local,exit[0],exit[1]),'blocked at '+stop.name);
  if(start)for(let d=3.4;d<=11;d+=.1){
    assert(!obstructed(local,x+d*Math.sin(exit[2]),z+d*Math.cos(exit[2])));
  }
  for(const to of laterStops(stop)){
    assert.equal(road,to.road);const len=to.d-stop.d;
    assert(len>500&&len<2500);
    trips.push(Math.round(len))
  }
  if(stop.i%3!==0)continue;
  let localRoads;
  for(let d=0;d<callsAlongRiver[stop.i+2].d-stop.d;d+=.5){
    const q=vehiclePose(road,stop.d+d,2.18,5.7);
    if(d%25===0)localRoads=slice(features,q.x-31,q.z-31,62);
    assert(Number.isFinite(q.yaw));
    assert(!obstructed(localRoads,q.x,q.z),'obstacle '+stop.dir+' '+d);
    assert(localRoads.some(f=>f.type===0&&f.kind==='r'&&f.lines.some(s=>lineDistance(q.x,q.z,s)<f.width/2)),'outside carriageway '+stop.dir+' '+d);
    samples++
  }
}
assert.equal(trips.length,6);assert.equal(callsAlongRiver.length,6);
let metres=0;
for(const road of streets){
  metres+=road.length;
  for(let d=0;d<road.length;d+=60){
    const q=vehiclePose(road,d);
    assert(Number.isFinite(q.yaw));assert(visibleRoads(q.x,q.z,100).get(road).dist<.01)
  }
}
console.log('PASS',streets.length,'roads,',Math.floor(metres),'directed metres,',trips,'bus rides,',samples,'road checks')
