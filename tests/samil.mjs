import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {samil,samilCue,samilSpan,resumeSamil,eveningPaper,paperHit} from '../site/dist/districts/samil.js';
import {indexTransit} from '../site/dist/districts/transit.js';
import {decode,slice,segments,lineDistance,obstructed} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';

const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=load('courses'),area=slice([...decode(load('7-2')),...marketLayer('7-2')],7690,2550,160);
const crossings=indexTransit(load('transit'))(7700,2580,110).filter(t=>t.parts);
const old=[samil[0],[7715.6,2640.5],[7730.6,2639.8],[7747.5,2639.5],[7745.2,2618.2],[7744.1,2590.2],samil.at(-1)];
const same=(p,q)=>p[0]===q[0]&&p[1]===q[1];
for(const i of [0,3,5]){
  const a=samil[i],b=samil[i+1];
  assert(crossings.some(f=>same(f.path[0],a)&&same(f.path.at(-1),b)||same(f.path[0],b)&&same(f.path.at(-1),a)))
}
let probes=0,migrated=0,pairs=0;
for(const s of segments(samil)){
  const n=Math.ceil(s.l/.08);
  for(let i=0;i<=n;i++)for(const side of [-.7,0,.7]){
    const x=s.x+s.dx*i/n+side*s.dz/s.l,z=s.z+s.dz*i/n-side*s.dx/s.l;
    assert(!obstructed(area,x,z),[x,z].join(','));probes++
  }
}
assert(paperHit(...eveningPaper.target));assert(!paperHit(...eveningPaper.spot));
assert.equal(connect(courses,2,5).length,813);
for(let from=0;from<10;from++)for(let to=0;to<10;to++){
  if(from===to)continue;
  const r=connect(courses,from,to),leg=r.legs.find(l=>l.id==='2-5');
  if(!leg){const s={step:6};assert.equal(resumeSamil(r,s),s);continue}
  pairs++;
  const back=leg.from===5,first=r.points.findIndex(p=>same(p,back?samil.at(-1):samil[0]));
  const before=back?old.slice().reverse():old;
  assert(!samilSpan(r,first));assert(!samilSpan(r,first+samil.length));
  const cues=[];
  for(let i=1;i<samil.length;i++){
    const step=first+i,cue=samilCue(r,step,r.remaining[step-1]);
    if(cue.startsWith('삼일대로 ')&&cue.includes('/3'))cues.push(cue.split(' ')[1])
  }
  assert.deepEqual(cues,['1/3','2/3','3/3']);
  const visit=wayStops(r).find(s=>s.pin.title===eveningPaper.name);
  assert(visit&&visit.gap<.001);
  const base={from,id:r.id,visitedStops:['을지 활판소']};
  for(let i=1;i<before.length;i++){
    for(const t of [.05,.3,.5,.8,.95]){
      const [x,z]=before[i].map((v,j)=>v*t+before[i-1][j]*(1-t));
      const prior={...base,x,z,step:first+i};
      const now=resumeSamil(r,prior);
      assert.equal(resumeSamil(r,now),now);assert.deepEqual(now.visitedStops,base.visitedStops);
      assert(samilSpan(r,now.step));assert(!obstructed(area,now.x,now.z));
      const part=segments([r.points[now.step-1],r.points[now.step]])[0];
      assert(lineDistance(now.x,now.z,part)<.001);
      const other=resumeSamil(r,{...prior,nearby:{title:'상점'}});
      assert.equal(other.x,x);assert.equal(other.z,z);migrated++
    }
  }
  for(let step=1;step<r.points.length-3;step++){
    if(step>first&&step<=first+6)continue;
    const s={...base,x:7599.36,z:2358,step};
    const next=resumeSamil(r,s);
    assert.equal(next.step,step+(step>first?3:0));
    assert.equal(next.x,s.x);assert.equal(next.z,s.z);
    assert.equal(resumeSamil(r,next),next)
  }
}
console.log('PASS · three crossings,',probes,'footway samples,',pairs,'directed itineraries,',migrated,'previous junction saves')
