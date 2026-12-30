import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {whale,whalePoint,onStage} from '../site/dist/districts/whalepath.js';
import {ribbons,returns,pendant,cableHeight} from '../site/dist/districts/tideline.js';
import {piers} from '../site/dist/districts/line2.js';
import {decode,obstructed,lineDistance,segments} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const features=['13-4','13-5','14-5','15-5'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const edges=new Map();
for(const f of features)if(f.kind==='b'&&!f.booth)
  for(const s of segments(f.p,true))edges.set([f.id,s.x,s.z].join(':'),{f,s});
const edge=(id,x,z)=>{
  const key=[id,x,z].join(':'),pair=edges.get(key);assert(pair,key);return pair
};
assert.equal(new Set(returns.map(r=>r.slice(0,3).join(':'))).size,13);
for(const [id,x,z,,art] of returns){
  const {f,s}=edge(id,x,z);assert(!f.metro);
  assert(art===-1?s.l/6>5.7:s.l>6);assert(f.h>=3.4)
}
assert.equal(new Set(ribbons.map(r=>r[0])).size,16);
for(const [index,[d,id,x,z,w]] of ribbons.entries()){
  const {f,s}=edge(id,x,z),p=piers.find(q=>q.d===d);
  assert(f.h>=cableHeight(1)&&p);
  const distance=lineDistance(p.x-w*Math.cos(p.yaw),p.z+w*Math.sin(p.yaw),s);
  assert(distance<.052,'pillar '+d+' anchor misses facade by '+distance);
  for(let i=0;i<5;i++){
    const {t,y,scale}=pendant(i,index);
    assert(y<cableHeight(t));
    assert(y-.49*scale>(i===4?4.1:5));
    if(i===4)assert((1-t)*(w-4.278)<2.3)
  }
}
const {f,s}=edge(6161300,14895.2,5494.6);
assert.equal(f.metro.i,2);
const bays=Math.ceil(s.l/7.15);
const stage=Array.from({length:bays},(_,i)=>{
  const t=(i+.5)/bays;
  return onStage(s.x+t*s.dx-.093*s.dz/s.l,s.z+t*s.dz+.093*s.dx/s.l)
});
assert.deepEqual(stage.flatMap((v,i)=>v?[i]:[]),[8]);
assert(!obstructed(features,...whale.spot));
assert(features.some(f=>f.kind==='r'&&f.id===196797&&f.lines.some(s=>lineDistance(...whale.spot,s)<.001)));
for(const side of [-1.285,-1.674])assert(!obstructed(features,...whalePoint(side,1.805)));
for(const d of [6.27,6.81])for(let i=-14;i<=14;i++){
  const yaw=i*.02;
  for(let r=0;r<=d;r+=.12)assert(!obstructed(features,...whalePoint(r*Math.sin(yaw),.91+r*Math.cos(yaw)),true))
}
const routes=[connect(courses,7,9),connect(courses,9,7)];
for(const id of ['ilgam','aquarium','eastramble']){
  routes.push(restoreRoute(courses,{id,from:8}),restoreRoute(courses,{id:id+'back',from:id==='eastramble'?9:8}))
}
for(const r of routes){
  const found=wayStops(r).filter(s=>s.pin.title===whale.name);
  assert.equal(found.length,1,r.id);assert(found[0].gap<.02,r.id+' '+found[0].gap)
}
console.log('PASS 16 spans, 80 lanterns, 13 returns, orca bay, portrait rays and 8 approaches')
