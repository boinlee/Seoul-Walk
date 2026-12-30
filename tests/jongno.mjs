import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {jongWest,jongEast,supyo} from '../site/dist/districts/jongno-data.js';
import {jongSpan,jongCue,resumeJong,jongCrossings,jongSpace,atChime,chimes,fishView} from '../site/dist/districts/jongno.js';
import {sealText,validSeal,sealShop} from '../site/dist/districts/jongseal.js';
import {indexTransit,gameCrossings} from '../site/dist/districts/transit.js';
import {vehiclePose,visibleRoads} from '../site/dist/districts/busway.js';
import {decode,segments,slice,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
const read=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const {courses}=read('courses'),features=slice([...decode(read('7-2')),...marketLayer('7-2')],7669,2140,400);
assert.equal(chimes.length,4);
for(const p of chimes){
  assert(atChime(...p));assert(obstructed(features,...p));
  assert(!obstructed(features,p[0],p[1]+1.08))
}
assert(!obstructed(features,...fishView.spot));assert(!obstructed(features,...fishView.at(...fishView.pose)));
assert(wayStops(connect(courses,4,5)).find(s=>s.pin.title===fishView.name).gap<.16);
const index=indexTransit(read('transit'),gameCrossings);
for(const [i,path] of jongCrossings.entries()){
  const [a,b]=path;
  const stripes=index(...a,0).find(f=>f.parts&&f.parts.some(p=>lineDistance(...a,p)<.1)&&
    f.parts.some(p=>lineDistance(...b,p)<.1));
  assert(stripes);assert.equal(stripes.authored,i!==0)
}
assert.equal(sealText(' 밤, 서울 1234!'),'밤서울1');
assert.equal(sealText('한글'),'한글');
assert.equal(sealText('  !!'),'');
for(const q of [{text:'',ink:0},{text:'테스트',ink:3},{text:'다섯글자임',ink:1},null])
  assert(!validSeal(q));
assert(validSeal({text:'서울산책',ink:0}));
assert(!obstructed(features,...sealShop.at(...sealShop.pose)));
assert(wayStops(connect(courses,4,2)).find(s=>s.pin.title===sealShop.name).gap<.01);
let probes=0,migrations=0,passes=0,minimum=Infinity;
const trips=[];
for(let a=0;a<10;a++)for(let b=0;b<10;b++)if(a!==b)trips.push(connect(courses,a,b));
for(const [old,path] of [jongWest,jongEast,supyo]){
  for(const s of segments(path)){
    const n=Math.ceil(s.l/.08);
    for(let i=0;i<=n;i++){
      const x=s.x+s.dx*i/n,z=s.z+s.dz*i/n;
      assert(jongSpace(x,z));
      for(const f of [-.68,0,.68]){
        assert(!obstructed(features,x+f*s.dz/s.l,z-f*s.dx/s.l));probes++
      }
      // A perpendicular vehicle is allowed to cross the painted stripes.
      for(const [road,{d}] of visibleRoads(x,z,12)){
        const p=vehiclePose(road,d,road.offset??(road.key?-1.18:.36),4.22);
        if(Math.abs(Math.sin(p.yaw)*s.dx+Math.cos(p.yaw)*s.dz)>.865*s.l)
          minimum=Math.min(minimum,Math.hypot(x-p.x,z-p.z))
      }
    }
  }
  for(const r of trips){
    const i=r.points.findIndex(([x,z])=>path[1][0]===x&&path[1][1]===z);
    if(i<0)continue;
    const s=jongSpan(r,i);assert(s);passes++;
    assert.equal(s.dir,r.points[i-1][0]===path[0][0]?1:-1);
    const c=path===jongWest[1]?4:path===jongEast[1]?2:3;
    const cross=s.a+(c+Number(s.dir>0))*s.dir;
    assert.equal(jongCue(r,cross,r.remaining[cross]+11),(path===supyo[1]?'수표교':'종로 횡단보도')+' · 11 m');
    for(let step=s.start+1;step<=s.end;step++)for(const t of [.12,.42,.64,.92]){
      const j=(step-s.a)*s.dir;
      const at=pts=>pts[j-s.dir].map((v,k)=>v+(pts[j][k]-v)*t);
      const [x,z]=at(old),[a,b]=at(path);
      const save={id:r.id,x,z,step,visitedStops:['종로 낙관방']},now=resumeJong(r,save);
      assert.equal(now.step,step);assert.equal(now.jongVersion,1);
      assert(Math.hypot(a-now.x,b-now.z)<.0001);
      assert(!obstructed(features,now.x,now.z));assert.equal(resumeJong(r,now),now);
      assert.deepEqual(now.visitedStops,save.visitedStops);migrations++;
      for(const extra of [{nearby:{title:'길'}},{x:7000},{jongVersion:1}]){
        const q={...save,...extra};assert.equal(resumeJong(r,q),q)
      }
    }
  }
}
assert.equal(passes,42);assert(minimum>4.9);
console.log('PASS',passes,'directed passages,',migrations,'legacy saves,',probes,'probes, minimum parallel gap',minimum.toFixed(2),'m');
