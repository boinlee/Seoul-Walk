import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {validPin,clearLine} from '../site/dist/nearby.js';
import {hangangRoad,wonhyoRoad} from '../site/dist/districts/namyeong-data.js';
import {namSpace,namSpan,namCrossings,resumeNam,namCue,bakery,stationPin,stationPath} from '../site/dist/districts/namwalk.js';
import {indexTransit,gameCrossings} from '../site/dist/districts/transit.js';
import {vehiclePose,visibleRoads} from '../site/dist/districts/busway.js';
import {decode,segments,slice,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {punched,punch,tickets,ticketIndex} from '../site/dist/districts/breadpass.js';
const read=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const {courses}=read('courses'),features=slice([...decode(read('6-5')),...marketLayer('6-5')],6180,5240,330);
const blocked=(x,z)=>obstructed(features,x,z);
const shop=features.find(f=>f.booth?.index===146);
assert.deepEqual([shop.booth.x,shop.booth.z,shop.booth.angle],[...bakery.target,bakery.angle]);
assert(!blocked(...bakery.spot));assert(!blocked(...bakery.at(...bakery.pose)));
assert(!blocked(...bakery.start.slice(2,4)));
const stops=wayStops(connect(courses,3,6));
const bread=stops.find(s=>s.pin.title===bakery.name),train=stops.find(s=>s.pin.title===stationPin.title);
assert(bread.gap<.12&&train.gap<.18);
assert(bread.remaining-train.remaining>116&&bread.remaining-train.remaining<118);
assert(validPin(stationPin));
const path=stationPath(blocked,{x:bakery.start[2],z:bakery.start[3]});
assert(path.length>116&&path.length<121);assert.equal(path.local,stationPin);
assert(!stationPath(blocked,{x:6010,z:5000}));assert(!stationPath(()=>true,{x:bakery.start[2],z:bakery.start[3]}));
for(const s of segments(path.points)){
  const x=s.x+s.dx*.4,z=s.z+s.dz*.4;
  const resumed=stationPath(blocked,{x,z});
  assert(Math.abs(resumed.length-(path.length-s.offset-s.l*.4))<.002);
  for(let i=1;i<resumed.points.length;i++)assert(clearLine(blocked,resumed.points[i-1],resumed.points[i]))
}
for(const i of [null,'1',-1,3,1.1,NaN])assert(!ticketIndex(i));
const save={breadPasses:[4,'2',0,2,0],breadOrder:2};
assert.deepEqual(tickets(save),[0,2]);assert(!punch({}));assert(punch(save));assert(!punch(save));
assert(punched(save,2)&&!punched(save,0));save.breadOrder=0;assert(punch(save));assert(punched(save,2));
const index=indexTransit(read('transit'),gameCrossings);
for(const [i,[a,b]] of namCrossings.entries()){
  const f=index(...a,0).find(q=>q.parts?.some(s=>lineDistance(...a,s)<.12)&&q.parts.some(s=>lineDistance(...b,s)<.12));
  assert(f);assert.equal(f.authored,i!==1)
}
assert(index(8153,2611,3).some(s=>s.type===2&&s.name==='3'&&s.x===8154.5&&s.z===2612.4));
let probes=0,min=Infinity,passes=0,restores=0;
const trips=[];
for(let a=0;a<10;a++)for(let b=0;b<10;b++)if(a!==b)trips.push(connect(courses,a,b));
for(const [old,now] of [hangangRoad,wonhyoRoad]){
  for(const s of segments(now)){
    const n=Math.ceil(s.l/.08);
    for(let j=0;j<=n;j++){
      const x=s.x+s.dx*j/n,z=s.z+s.dz*j/n;
      assert(namSpace(x,z));
      for(const w of [-.68,0,.68]){assert(!blocked(x+w*s.dz/s.l,z-w*s.dx/s.l));probes++}
      for(const [road,{d}] of visibleRoads(x,z,14)){
        const p=vehiclePose(road,d,road.offset??(road.key?-1.18:.36),4.22);
        if(Math.abs(Math.sin(p.yaw)*s.dx+Math.cos(p.yaw)*s.dz)>.865*s.l)
          min=Math.min(min,Math.hypot(x-p.x,z-p.z))
      }
    }
  }
  for(const r of trips){
    const i=r.points.findIndex(([x,z])=>x===now[1][0]&&z===now[1][1]);
    if(i<0){assert(!r.legs.some(l=>l.id==='3-6'));continue}
    const s=namSpan(r,i);assert(s);passes++;
    const cross=s.a+s.dir*((now===hangangRoad[1]?2:0)+Number(s.dir>0));
    assert.match(namCue(r,cross,r.remaining[cross]+9),/^(한강대로 횡단보도|청파로 건너기) · 9 m$/);
    for(let step=s.start+1;step<=s.end;step++)for(const t of [.05,.2,.45,.87,.99]){
      const j=(step-s.a)*s.dir;
      const at=q=>q[j-s.dir].map((n,k)=>n+(q[j][k]-n)*t);
      const [x,z]=at(old),[u,v]=at(now);
      const saved={step,x,z,id:r.id,visitedStops:[stationPin.title]},q=resumeNam(r,saved);
      assert.equal(q.namVersion,1);assert.equal(q.step,step);assert.equal(q.id,r.id);
      assert(Math.hypot(q.x-u,q.z-v)<1e-6);assert(!blocked(q.x,q.z));
      assert.deepEqual(q.visitedStops,saved.visitedStops);assert.equal(resumeNam(r,q),q);restores++;
      for(const change of [{nearby:stationPin},{x:6600},{namVersion:1}]){
        const a={...saved,...change};assert.equal(resumeNam(r,a),a)
      }
    }
  }
}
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
for(const dir of [[3,6],[6,3]])for(const base of [1.37,4.22])
  assert.deepEqual(parallelRuns(connect(courses,...dir),base),[]);
assert(passes>=4&&min>5.9);
console.log('PASS',passes,'directed sections,',restores,'old saves,',probes,'probes, parallel separation',min.toFixed(2),'m, free walk',path.length.toFixed(2),'m');
