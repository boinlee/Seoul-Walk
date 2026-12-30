import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {arcade,arcadeSpan,arcadeCue,resumeArcade} from '../site/dist/districts/euljiwalk.js';
import {decode,segments,lineDistance,obstructed,slice} from '../site/dist/districts/geography.js';
import {indexTransit} from '../site/dist/districts/transit.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {visibleRoads,vehiclePose} from '../site/dist/districts/busway.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses'),tile=[...decode(read('8-2')),...marketLayer('8-2')];
const nearby=slice(tile,8320,2530,360);
const retired=[[8358,2688.5],[8390.3,2617.4],[8440.5,2614.3],[8439.8,2600.2],
  [8614.8,2589.4],[8623,2580.6],[8615,2571.8],[8614.6,2562.3]];
const parts=segments(arcade);
const crossings=indexTransit(read('transit'))(8440,2604,49).filter(q=>q.parts);
// The painted crossing reaches one metre past our south-side turn.
// Compare the stripe axis between the two traffic lanes.
assert(crossings.some(f=>f.path[0][1]<2601&&f.path.at(-1)[1]>2613&&
  [2601,2604,2607,2610,2613].every(z=>{
    const s=parts[2],x=s.x+(z-s.z)*s.dx/s.dz;
    return f.parts.some(line=>lineDistance(x,z,line)<.09)
  })));
const roads=Array.from(visibleRoads(8440,2604,20).keys()).filter(r=>r.name==='을지로');
assert.equal(roads.length,2);
let clearance=Infinity,trafficGap=Infinity,probes=0,migrations=0;
for(const [i,s] of parts.entries()){
  const n=Math.ceil(s.l/.08);
  for(let j=0;j<=n;j++){
    const x=s.x+j*s.dx/n,z=s.z+j*s.dz/n;
    for(const side of [-.75,0,.75]){
      assert(!obstructed(nearby,x+side*s.dz/s.l,z-side*s.dx/s.l));probes++
    }
    if(i===2)continue; // a signed crossing, not a parallel traffic lane
    for(const road of roads){
      for(const line of road.spans)clearance=Math.min(clearance,lineDistance(x,z,line))
    }
  }
}
assert(clearance>3.2);
for(const road of roads){
  const d=visibleRoads(8440,2604,20).get(road).d;
  for(let j=-185;j<185;j+=.4)for(const base of [4.22,1.37]){
    const {x,z,yaw}=vehiclePose(road,d+j,road.offset??(road.key?-1.18:.36),base);
    assert(Number.isFinite(yaw));
    for(const i of [1,3,4,5])trafficGap=Math.min(trafficGap,lineDistance(x,z,parts[i]))
  }
}
assert(trafficGap>2.85);
for(const back of [false,true]){
  const via=(a,b)=>back?connect(courses,b,a):connect(courses,a,b);
  for(const r of [via(5,8),via(7,9),restoreRoute(courses,{from:5,id:back?'bangsanback':'bangsan'})]){
    const s=arcadeSpan(r,r.points.findIndex(([x,z])=>x===8493&&z===2592.5));
    assert.equal(s.dir,back?-1:1);assert(!arcadeSpan(r,s.start));assert(!arcadeSpan(r,s.end+1));
    const cross=s.a+(back?2:3)*s.dir;
    assert.equal(arcadeCue(r,cross,r.remaining[cross]+12),'을지로 횡단보도 · 12 m');
    assert.equal(arcadeCue(r,cross-1,r.remaining[cross-1]+11),'횡단보도까지 11 m');
    for(let j=1;j<retired.length;j++)for(const t of [.1,.35,.65,.9]){
      const [x,z]=retired[j-1].map((v,h)=>v+(retired[j][h]-v)*t);
      const step=s.a+(back?j-1:j)*s.dir;
      const save={from:r.from,id:r.id,x,z,step,visitedStops:['을지로 전구 골목']};
      const now=resumeArcade(r,save);
      assert.equal(now.id,r.id);assert.equal(now.arcadeVersion,1);
      assert.deepEqual(now.visitedStops,save.visitedStops);
      assert(arcadeSpan(r,now.step));assert.equal(resumeArcade(r,now),now);
      const a=r.points[now.step-1],b=r.points[now.step];
      assert(lineDistance(now.x,now.z,segments([a,b])[0])<.001);
      assert(!obstructed(nearby,now.x,now.z));migrations++;
      for(const extra of [{nearby:{title:'시장'}},{x:8720},{arcadeVersion:1},{step:s.start}]){
        const fresh={...save,...extra};assert.equal(resumeArcade(r,fresh),fresh)
      }
    }
  }
}
console.log('PASS · Euljiro crossing,',probes,'footway probes,',clearance.toFixed(2),'m from lane centre,',trafficGap.toFixed(2),'m from passing vehicles’ centres,',migrations,'legacy saves')
