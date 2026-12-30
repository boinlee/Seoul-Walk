import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cell,size,decode,slice,segments,obstructed} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {connect,onward,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {southLinks,gates,lanterns,riverPoint,ribbons,waterOffset,hueIndex,span} from '../site/dist/districts/wonhyo.js';
import {allShops,shopRecord,shopBooks} from '../site/dist/districts/yongsanwalk.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=read('courses'),{courses}=data,main=connect(courses,3,6);
const full=[],out=southLinks.filter(v=>!v.back),trip=v=>restoreRoute(courses,v);
const lengths=[1659.107,1974.005,1282.404,1473.648,1215.593,945.038];
assert.equal(southLinks.length,12);assert.equal(new Set(southLinks.map(v=>v.id)).size,12);
for(const r of southLinks){
  const w=trip(r),opposite=trip(southLinks.find(j=>j.key===r.key&&j.back!==r.back));
  assert(Math.abs(w.length-lengths[r.i])<.001);
  assert.deepEqual(w.points,opposite.points.slice().reverse());
  assert.deepEqual(w.points[0],r.gate);
  assert.deepEqual(w.points.at(-1),gates[r.i+Number(!r.back)]);
  // The two summit landmarks project to the same endpoint in both
  // directions. Compare exact positions without imposing an order on ties.
  const stops=wayStops(w),back=wayStops(opposite);
  assert.equal(stops.length,back.length);
  for(const v of stops){
    const q=back.find(t=>t.pin.title===v.pin.title);
    assert(q&&Math.abs(q.remaining+v.remaining-w.length)<.001)
  }
  assert.equal(trip({from:0,id:r.id}),null);assert.equal(restoreRoute([],r),null);
  const [x,z]=r.gate;
  assert.deepEqual(onward(data,x,z).filter(q=>q.id===r.id),[w]);
  assert(!onward(data,x+2,z).some(q=>q.id===r.id));
  if(!r.back)full.push(...w.points.slice(r.i?1:0))
}
assert.deepEqual(full,main.points);
assert.deepEqual(full.slice().reverse(),connect(courses,6,3).points);
const stops=wayStops(main).map(q=>q.pin.title);assert.equal(stops.length,20);
assert.deepEqual(wayStops(trip(out[4])).map(q=>q.pin.title),[lanterns[0].name,'원효대교',lanterns[1].name]);
assert.deepEqual([null,-1,0,1,2,3,1.5,'1'].map(v=>hueIndex([v],0)),[0,0,0,1,2,0,0,0]);

const tiles=new Map(),cells=new Map();
function near(x,z){
  const id=Math.floor(x/size)+'-'+Math.floor(z/size);
  if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
  const a=Math.floor(x/cell)*cell,b=Math.floor(z/cell)*cell,key=a+'/'+b;
  if(!cells.has(key))cells.set(key,slice(tiles.get(id),a,b,cell));
  return cells.get(key)
}
let checks=0;
function open(x,z){
  checks++;assert(!obstructed(near(x,z),x,z),'blocked at '+x+','+z)
}
function walk(points){
  for(const s of segments(points)){
    const n=Math.ceil(s.l/.1);
    for(let i=0;i<=n;i++)open(s.x+s.dx*i/n,s.z+s.dz*i/n)
  }
}

walk(full);
const courseSamples=checks;
let railChecks=0;
for(let i=65;i<10*span-65;i++){
  for(const side of [-1,1]){
    open(...riverPoint(i/10,.88*side));
    const [x,z]=riverPoint(i/10,1.21*side);
    assert(obstructed(near(x,z),x,z),'Missing rail '+i+' '+side);
    assert(Math.abs(waterOffset(x,z)-1.21*side)<.0001);
    railChecks++
  }
}
for(const l of lanterns){
  assert(stops.includes(l.name));open(...l.spot);
  const [x,z]=l.target;assert(obstructed(near(x,z),x,z));
  assert(ribbons.every(m=>Math.abs(l.d-m)>16))
}
assert(ribbons.every(m=>Math.abs(m-570)>18));
const items=new Set();
for(const [book] of shopBooks.entries()){
  const stores=allShops.filter(v=>v.book===book),picked=[];
  const route=trip(out[[1,2,3,5][book]]);
  for(const s of stores){
    const [u,v]=s.door;
    assert(stops.includes(s.title));assert(wayStops(route).some(t=>t.pin.title===s.title));
    walk([s.start.slice(2,4),s.door]);
    assert(Math.hypot(s.start[2]-u,s.start[3]-v)<s.pin.range);
    if(book!==3){
      const f=near(s.x,s.z).find(f=>f.booth?.index===s.index);
      assert.deepEqual([f.booth.x,f.booth.z,f.booth.angle],[s.x,s.z,s.angle])
    }
    const before=shopRecord(book,picked);assert.equal(before.next,s.title);
    for(const [item] of s.goods.dialog.slice(3)){items.add(item);picked.push(item)}
    assert.equal(shopRecord(book,picked).count,before.count+1)
  }
  assert(!shopRecord(book,picked).next)
}
assert.equal(items.size,24);
console.log('PASS Namsan to Yeouido',{walks:southLinks.length,metres:main.remaining[0],courseSamples,railChecks,checks,stops:stops.length,shops:allShops.length,gifts:items.size})
