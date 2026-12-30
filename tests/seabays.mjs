import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {wayStops} from '../site/dist/waystops.js';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {segments,decode,obstructed} from '../site/dist/districts/geography.js';
import {seaBays,seaByName,seaRecord,seaClear,seaStamp} from '../site/dist/districts/seabays.js';
import {craftWalls} from '../site/dist/districts/shoestreet.js';
import {fronts,walls} from '../site/dist/districts/platforms.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses'),trunk=connect(courses,8,9);
const tiles=['13-5','14-5'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
let checks=0;
const names=seaBays.map(b=>b.title);
for(const b of seaBays){
  const {building:id,bay,x,z,at,angle,goods,door,title,pin}=b;
  const [,u,v,n]=fronts.find(([key])=>key===id);
  const wall=walls.get([id,u,v].join(':'));
  assert.equal(wall.stores[bay].name,title);
  // The cobbler district replaces the usual shop strip on three buildings.
  const craft=craftWalls.get(id);
  if(craft){
    assert.deepEqual([craft.x,craft.z,craft.list.length],[u,v,n]);
    assert.equal(craft.list[bay].slice(1),title)
  }
  const lines=segments(tiles.find(q=>q.id===id).p,true);
  const edge=lines.find(q=>q.x===u&&q.z===v),t=(bay+.5)/n;
  const sign=Math.sign(lines.reduce((a,q)=>a+q.x*q.dz-q.z*q.dx,0));
  assert(Math.hypot(u+t*edge.dx-x,v+t*edge.dz-z)<.001);
  assert(Math.abs(Math.atan2(sign*edge.dz,-sign*edge.dx)-angle)<.000001);
  assert.equal(seaByName.get(title),b);
  assert(Math.hypot(door[0]-b.start[2],door[1]-b.start[3])<pin.range);
  for(let i=0;i<=90;i++){
    const p=at(.21-.75*i/90,1.28+3.03*i/90);
    assert(seaClear(...p)&&!obstructed(tiles,...p));checks++
  }
  for(const a of [-.54,-.27,0,.27,.54])for(let i=0;i<=84;i++){
    const p=at(8.348*Math.sin(a)*i/84,.5+(8.348*Math.cos(a)-.5)*i/84);
    assert(!obstructed(tiles,...p,true));checks++
  }
  const both=goods.dialog.slice(3).map(([s])=>s);
  assert.equal(seaRecord([...both,...both]).count,1)
}
assert.equal(new Set(seaBays.flatMap(b=>b.goods.dialog.slice(3).map(([v])=>v))).size,8);
for(let j=0;j<16;j++){
  const held=seaBays.map((b,i)=>b.goods.dialog[3+((j>>i)&1)][0]);
  assert.deepEqual(seaRecord(held),{stamp:seaStamp,total:4,count:4,next:undefined});
  for(let i=0;i<4;i++)assert.equal(seaRecord(held.slice(0,i)).next,names[i])
}
for(const r of [trunk,connect(courses,7,9),...['aquarium','yeonmu'].map(id=>restoreRoute(courses,{id,from:8}))]){
  const stalls=wayStops(r).filter(q=>seaByName.has(q.pin.title));
  assert.deepEqual(stalls.map(q=>q.pin.title),names);
  assert(stalls.every(s=>s.gap<=s.pin.maxGap))
}
const marks=wayStops(trunk).filter(q=>['아차산로 고가길',...names,'건대입구역 고래극장'].includes(q.pin.title));
assert.equal(marks.length,6);
const gaps=marks.slice(1).map((q,i)=>Math.round(marks[i].remaining-q.remaining));
assert.deepEqual(gaps,[228,118,139,245,161]);
console.log('PASS four shop walls, 16 collections, pedestrian and camera samples',checks,'gaps (m)',gaps)
