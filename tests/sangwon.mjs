import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {decode,lineDistance,segments,obstructed} from '../site/dist/districts/geography.js';
import {gameCrossings,indexTransit} from '../site/dist/districts/transit.js';
import {piers} from '../site/dist/districts/line2.js';
import {former,junction,mainZebra,sideZebras,sangwonSpan,sangwonCue,restoreSangwon} from '../site/dist/districts/sangwon.js';
import {masts,railCorner} from '../site/dist/districts/railcorner.js';
import {face} from '../site/dist/districts/streets.js';
import {railWork,workClear,workRecord,workFrames,craftStamp} from '../site/dist/districts/railwork.js';
import {workWindow,railGift} from '../site/dist/districts/railart.js';
import {wayStops} from '../site/dist/waystops.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const route=id=>restoreRoute(courses,{from:8,id});
const f=['12-4','13-4','13-5'].flatMap(id=>decode(read(id)));
const features=f.filter(o=>o.x2>13120&&o.x1<13280&&o.z2>4760&&o.z1<4880);
const lines=segments(junction);
for(const [i,id] of [[1,196812],[3,196792]]){
  const lane=features.find(r=>r.id===id);
  assert(lane.lines.some(s=>lineDistance(...junction[i],s)<.28))
}
for(const {x,z} of masts){
  assert(!obstructed(features,x,z));
  assert(lines.every(s=>lineDistance(x,z,s)>2.9));
  for(const r of features.filter(q=>q.lines&&q.width))assert(r.lines.every(s=>lineDistance(x,z,s)>r.width/2+1))
}
const transit=read('transit');
const overlay=custom=>indexTransit(transit,custom)(13118,4760,122);
const raw=overlay(),game=overlay(gameCrossings);
for(const path of [mainZebra,...sideZebras]){
  assert(!raw.some(s=>s.authored));
  assert.equal(game.filter(s=>s.path===path&&s.authored).length,1)
}
assert.deepEqual(raw,game.filter(s=>!s.authored));
for(const p of piers)assert(lines.every(s=>lineDistance(p.x,p.z,s)>3));
let checked=0,restored=0;
for(const s of lines)for(let n=0;n<=Math.ceil(10*s.l);n++){
  const t=Math.min(1,n/(10*s.l)),x=s.x+t*s.dx,z=s.z+t*s.dz;
  for(const off of [-.52,0,.52]){
    assert(!obstructed(features,x-off*s.dz/s.l,z+off*s.dx/s.l));checked++
  }
}
for(const walk of [route('railwalk'),route('airmail'),route('railframes'),connect(courses,7,9),
                    route('railwalkback'),route('airmailback'),route('railframesback'),connect(courses,9,7)]){
  const steps=walk.points.map((_,i)=>i).filter(i=>sangwonSpan(walk,i));
  assert.equal(steps.length,4);
  assert.match(sangwonCue(walk,steps[0],walk.remaining[steps[0]]+13),/13 m · 오른쪽/);
  assert.match(sangwonCue(walk,steps[2],walk.remaining[steps[2]]+6),/6 m 왼쪽/);
  const names=railWork.map(q=>q.title),stops=wayStops(walk).map(s=>s.pin.title).filter(t=>names.includes(t));
  const {dir,a}=sangwonSpan(walk,steps[0]);
  assert.deepEqual(stops,dir===1?names:names.reverse());
  for(const step of steps){
    const j=(step-a)*dir,[x,z]=former[j-dir],[u,v]=former[j],count=Math.ceil(10*Math.hypot(x-u,z-v));
    for(let n=0;n<=count;n++){
      const old={step,x:x+(u-x)*n/count,z:z+(v-z)*n/count,yaw:1};
      const after=restoreSangwon(walk,old),s=lines[Math.max(j,j-dir)-1];
      assert(lineDistance(after.x,after.z,s)<.08);
      assert.equal(after.step,step);
      assert.equal(restoreSangwon(walk,after),after);
      if(Math.max(j,j-dir)===4&&old.x>13151)assert.equal(old,after);
      for(const opts of [{nearby:true},{sangwonVersion:1},{x:x-300}]){
        const other={...old,...opts};assert.equal(restoreSangwon(walk,other),other)
      }
      restored++
    }
  }
}
assert.equal(Math.round(route('railwalk').remaining[0]),905);
assert.equal(Math.round(route('airmail').remaining[0]),1718);
assert.equal(connect(courses,5,8).length,8117);
const k={stalls:[],cyl(){},ball(){},rod(){},sign(){},pool(){},glow(){},wall(){},
  box(x,y,z,...args){
    assert([x,y,z,...args.slice(0,3)].every(Number.isFinite));
    assert(args.slice(0,3).every(n=>n>0&&n<12),'outsize facade or hand prop')
  }};
const occupied=[];
railCorner(k,()=>true,occupied);assert.equal(occupied.length,2);
const photos=[];
for(const q of railWork){
  assert(workClear(...q.door));
  assert(!obstructed(f,...q.door));
  workWindow(k,face(k,q.x,q.z,q.angle),9,q);
  for(const second of [true,false])railGift(k,q.craft,second);
  photos.push({workshop:q.key},{place:q.title+' · 옛 사진'})
}
assert.deepEqual(k.stalls.map(s=>s.title),railWork.map(q=>q.title));
assert.deepEqual(workFrames([...photos,{place:'고가길 세 컷 · 노을'},{workshop:'other',place:railWork[0].title+' · 테스트'}]).map(a=>a.length),[2,2,2]);
for(let mask=0;mask<8;mask++){
  const items=railWork.map((q,i)=>q.goods.dialog[3+((mask>>i)&1)][0]);
  for(let n=0;n<=3;n++){
    const found=workRecord(items.slice(0,n).flatMap(t=>[t,t]));
    assert.deepEqual(found,{stamp:craftStamp,total:3,count:n,next:railWork[n]?.title})
  }
}
console.log('PASS',checked,'paving probes,',restored,'old positions, two verges, four crossings, three shops, eight gift combinations');
