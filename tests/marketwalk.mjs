import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {vehiclePose,visibleRoads} from '../site/dist/districts/busway.js';
import {indexTransit,gameCrossings} from '../site/dist/districts/transit.js';
import {segments,decode,obstructed,slice,lineDistance} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {tiger,gallery,marketSpan,marketCue,creek,corner,resumeMarket} from '../site/dist/districts/marketwalk.js';
const read=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const {courses}=read('courses'),index=indexTransit(read('transit'),gameCrossings);
const oldCreek=[[7565.1,2413.6],[7563.7,2419.2],[7571.2,2424.9],[7575.4,2430.1]];
const oldMarket=[[8642.4,2528.8],[8656.5,2526],[8662.8,2524.9],[8662.5,2520],[8675.6,2519.4]];
const trips=['bangsan','bangsanback'].map(id=>restoreRoute(courses,{from:5,id}));
for(let a=0;a<10;a++)for(let b=0;b<10;b++)if(a!==b)trips.push(connect(courses,a,b));
let probes=0,restores=0;
for(const [id,subject,before,now,crossing] of [['7-2',tiger,oldCreek,creek,0],['8-2',gallery,oldMarket,corner,2]]){
  const [x,z]=subject.spot;
  const area=slice([...decode(read(id)),...marketLayer(id)],x-50,z-50,100);
  for(const p of [subject.spot,subject.start.slice(2,4),subject.at(...subject.pose)])
    assert(!obstructed(area,...p));
  const line=segments(now)[crossing];
  const mark=index(x-28,z-28,56).find(f=>f.parts&&f.path.every(p=>lineDistance(...p,line)<.12));
  assert(mark&&mark.length>10);assert.equal(mark.authored,subject===tiger);
  for(const s of segments(now)){
    const n=Math.ceil(s.l/.08);
    for(let j=0;j<=n;j++)for(const lane of [-.62,0,.62]){
      const x=s.x+s.dx*j/n+lane*s.dz/s.l,z=s.z+s.dz*j/n-lane*s.dx/s.l;
      assert(!obstructed(area,x,z),[x,z].join(','));probes++
    }
  }
  for(const r of trips){
    const i=r.points.findIndex(p=>p[0]===now[1][0]&&p[1]===now[1][1]);
    if(i<0)continue;
    const s=marketSpan(r,i);assert(s);
    const step=s.a+(crossing+Number(s.dir>0))*s.dir;
    assert.match(marketCue(r,step,r.remaining[step]+5),subject===tiger?/장통교 앞 건널목 · 5 m/:/창경궁로 횡단보도 · 5 m/);
    assert(wayStops(r).find(u=>u.pin.title===subject.name).gap<.02);
    for(let step=s.start+1;step<=s.end;step++)for(const t of [.05,.25,.5,.75,.95]){
      const j=(step-s.a)*s.dir;
      const at=path=>path[j-s.dir].map((v,k)=>v+t*(path[j][k]-v));
      const [x,z]=at(before),[u,v]=at(now),save={x,z,step,id:r.id,visitedStops:[subject.name]};
      const moved=resumeMarket(r,save);
      assert.deepEqual(moved.visitedStops,save.visitedStops);
      assert.equal(moved.step,step);assert.equal(moved.marketVersion,1);
      assert(Math.hypot(moved.x-u,moved.z-v)<.00001);
      assert.equal(resumeMarket(r,moved),moved);restores++;
      for(const alt of [{nearby:{title:subject.name}},{x:1234},{marketVersion:1}]){
        const a={...save,...alt};assert.equal(resumeMarket(r,a),a)
      }
    }
  }
}
assert(obstructed([],...tiger.target));assert(restores>300);
// Sweep the entire trip for long overlaps, including curved approaches
// outside the two junctions. Ignore short oblique intersections. Use the
// same steer lengths as the two types of vehicles in traffic.js.
function parallelRuns(trip,base){
  const runs=[];
  const current=new Map();
  for(const s of segments(trip.points)){
    const n=Math.ceil(s.l/.35);
    for(let i=0;i<n;i++){
      const x=s.x+s.dx*i/n,z=s.z+s.dz*i/n,at=s.offset+s.l*i/n;
      for(const [road,{d}] of visibleRoads(x,z,7)){
        const p=vehiclePose(road,d,road.offset??(road.key?-1.18:.36),base);
        if(Math.abs(Math.sin(p.yaw)*s.dx+Math.cos(p.yaw)*s.dz)<.865*s.l||
           Math.hypot(x-p.x,z-p.z)>=2.55)continue;
        let run=current.get(road.id);
        if(!run||at-run.end>1.5){
          run={id:road.id,start:at,end:at};runs.push(run);current.set(road.id,run)
        }
        run.end=at
      }
    }
  }
  return runs.filter(r=>r.end-r.start>3)
}
for(const [a,b] of courses)for(const dir of [[a,b],[b,a]])for(const base of [1.37,4.22])
  assert.deepEqual(parallelRuns(connect(courses,...dir),base),[],dir.join('→'));
for(const r of trips.slice(0,2))for(const base of [1.37,4.22])assert.deepEqual(parallelRuns(r,base),[]);
console.log('PASS',probes,'samples,',restores,'old saves, 12 city legs and Bangsan in both directions');
