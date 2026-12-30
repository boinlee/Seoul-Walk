import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {wayStops} from '../site/dist/waystops.js';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {segments,decode,obstructed} from '../site/dist/districts/geography.js';
import {storyShops,storyWalls,storyStops,storyClear,storyPicks,inkCount} from '../site/dist/districts/pildong.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses'),trunk=connect(courses,5,3);
const tiles=['7-2','8-2','8-3'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const all=[];
assert.equal(storyWalls.size,29);
for(const wall of storyWalls.values()){
  const {id,x,z,x1,z1,w,bays}=wall;
  const lines=segments(tiles.find(q=>q.id===id).p,true);
  assert(lines.some(q=>q.x===x&&q.z===z&&Math.hypot(q.x+q.dx-x1,q.z+q.dz-z1)<.001),id+' '+x+' '+z);
  assert(Math.abs(w*bays.length-Math.hypot(x1-x,z1-z))<.001);
  for(const [i,b] of bays.entries()){
    const t=(i+.5)/bays.length;
    assert(Math.hypot(x+t*(x1-x)-b.x,z+t*(z1-z)-b.z)<.001);
    all.push(b.title)
  }
}
assert.equal(all.length,65);assert.equal(new Set(all).size,all.length);
assert.equal(storyShops.length,6);
assert.equal(new Set(storyShops.flatMap(b=>b.goods.dialog.slice(3).map(v=>v[0]))).size,12);
let checks=0;
for(const [index,b] of storyShops.entries()){
  const {key,door,pin,at,start,portraitRadius}=b;
  assert.equal(b.scene,index);assert.equal(key,start[0]);assert(all.includes(b.title));
  assert(Math.hypot(door[0]-start[2],door[1]-start[3])<pin.range);
  for(let i=0;i<=90;i++){
    const p=at(.31-.93*i/90,1.21+2.85*i/90);
    assert(storyClear(...p)&&!obstructed(tiles,...p),key);checks++
  }
  for(const angle of [-.54,-.27,0,.27,.54])for(let i=1;i<=84;i++){
    const p=at(portraitRadius*Math.sin(angle)*i/84,portraitRadius*Math.cos(angle)*i/84);
    assert(!obstructed(tiles,...p,true),key+' '+angle+' '+i);checks++
  }
}
for(let j=0;j<64;j++){
  const picks=storyShops.map((b,i)=>(j>>i)&1);
  assert.deepEqual(storyPicks({bori:picks}),picks);
  for(let n=0;n<=6;n++)assert.equal(inkCount(storyPicks({bori:picks.slice(0,n)})),n)
}
assert.deepEqual(storyPicks({}),Array(6).fill(null));
assert.deepEqual(storyPicks({bori:[true,0,1,-1,'0',2,0]}),[null,0,1,null,null,null]);
const paths=['pildong','pildongback'].map(id=>restoreRoute(courses,{id,from:5}));
assert.equal(paths[0].points.length,58);
assert.deepEqual(paths[0].points,trunk.points.slice(0,58));
assert.deepEqual(paths[0].points,paths[1].points.slice().reverse());
for(const [i,r] of [trunk,...paths].entries()){
  const visits=wayStops(r).filter(s=>storyStops.includes(s.pin.title));
  assert.deepEqual(visits.map(v=>v.pin.title),i===2?storyStops.slice().reverse():storyStops);
  assert(visits.every(s=>s.gap<=s.pin.maxGap))
}
const marks=wayStops(trunk).filter(q=>['을지로 하늘 타자기',...storyStops,'필동 다람쥐 숲'].includes(q.pin.title));
const gaps=marks.slice(1).map((s,i)=>Math.round(marks[i].remaining-s.remaining));
assert.equal(gaps.length,7);assert.equal(Math.max(...gaps),423);
console.log('PASS',all.length,'frontages, 64 stories,',checks,'samples,',paths[0].length.toFixed(1),'m, gaps',gaps)
