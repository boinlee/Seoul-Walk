import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {connect,onward,restoreRoute} from '../site/dist/courseplan.js';
import {decode,segments,lineDistance,obstructed,slice} from '../site/dist/districts/geography.js';
import {indexTransit} from '../site/dist/districts/transit.js';
import {clothWalk,clothSpan,clothCue,resumeCloth,loomEnd,ddpEnd} from '../site/dist/districts/clothwalk.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=read('courses'),{courses}=data;
const tile=[...decode(read('9-2')),...marketLayer('9-2')];
const nearby=slice(tile,9350,2530,390);
const crossings=indexTransit(read('transit'))(9495,2626,75).filter(q=>q.parts);
const first=clothWalk(false);
assert.equal(Math.round(first.length),396);assert.deepEqual(first.points,clothWalk(true).points.reverse());
assert.deepEqual(onward(data,...loomEnd).map(w=>w.id),['clothwalk']);
assert.deepEqual(onward(data,...ddpEnd).map(w=>w.id),['clothwalkback','bangsanback','ribbonwalk']);
assert.equal(restoreRoute(courses,{from:8,id:'clothwalk'}),null);
const legacy=[[9443.2,2597.9],[9433.6,2637.6],[9445.8,2640.2],[9462,2641.3],[9476.3,2642.4],
  [9489,2642.1],[9502.1,2639.1],[9506.5,2636.4],[9508.3,2639.2],[9509.8,2641.9]];
const blend=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t];
const slip=tile.find(f=>f.kind==='r'&&f.id===76880);
const wall=segments(tile.find(f=>f.kind==='b'&&f.id===2025200).p,true);
const distance=(p,lines)=>Math.min(...lines.map(s=>lineDistance(...p,s)));
let oldCount=0,checks=0,gap=Infinity,edge=Infinity;
for(const back of [false,true]){
  const via=(a,b)=>back?connect(courses,b,a):connect(courses,a,b);
  const local=id=>restoreRoute(courses,{from:5,id:id+(back?'back':'')});
  for(const r of [via(5,8),via(7,9),local('bangsan'),local('clothwalk')]){
    const list=r.points.map((_,i)=>i).filter(i=>clothSpan(r,i));
    assert(list.length>=25);
    const s=clothSpan(r,list[0]);
    const {start,end,corner,cross,dir,d}=s;
    assert.equal(dir,back?-1:1);assert(!clothSpan(r,start));assert(!clothSpan(r,end+1));
    const cues=new Set(list.map(i=>clothCue(r,i,r.remaining[i-1])).filter(t=>t.startsWith('횡단보도')).map(t=>t.split(' ')[1]));
    assert.deepEqual([...cues],['1/3','2/3','3/3']);
    for(const [a,b] of [[-2,0],[0,6],[6,9]]){
      const one=cross+a*dir,two=cross+b*dir;
      const path=r.points.slice(Math.min(one,two),Math.max(one,two)+1),lines=segments(path);
      // The stripe overlay simplifies at .22 m and rounds to decimetres.
      // Require both exact ends as well as the full unsimplified centreline.
      assert(crossings.some(f=>[path[0],path.at(-1)].every(p=>[f.path[0],f.path.at(-1)].some(q=>p[0]===q[0]&&p[1]===q[1]))&&
        f.path.every(p=>distance(p,lines)<.01)&&path.every(p=>distance(p,f.parts)<.30)))
    }
    for(let j=0;j<d;j++){
      const step=corner+dir*j+(dir>0?1:0),a=r.points[step-1],b=r.points[step];
      const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.08);
      for(let k=0;k<=n;k++){
        const p=blend(a,b,k/n);
        assert(!obstructed(nearby,...p));checks++;
        if(j>=1&&j<d-2){
          gap=Math.min(gap,distance(p,wall));edge=Math.min(edge,distance(p,slip.lines)-slip.width/2)
        }
      }
      if(r.id.startsWith('clothwalk'))continue;
      const old=d===8?legacy.filter((_,i)=>i!==8):legacy;
      for(const t of [.1,.5,.9]){
        const [x,z]=blend(old[dir>0?j:j+1],old[dir>0?j+1:j],t);
        const record={id:r.id,from:r.from,step,x,z,visitedStops:['새벽 재봉실']};
        const now=resumeCloth(r,record),target=blend(a,b,t);
        assert(Math.hypot(now.x-target[0],now.z-target[1])<.00001);oldCount++;
        assert.equal(now.step,step);assert.deepEqual(now.visitedStops,record.visitedStops);
        assert.equal(resumeCloth(r,now),now);
        for(const extra of [{nearby:{title:'산책'}},{x:9710},{clothVersion:1},{step:start}]){
          const other={...record,...extra};assert.equal(resumeCloth(r,other),other)
        }
      }
    }
  }
}
assert(gap>1&&edge>.5,'wall '+gap+' curb '+edge);
console.log('PASS',checks,'samples,',oldCount,'old positions, clearance',gap.toFixed(2),edge.toFixed(2),'m')
