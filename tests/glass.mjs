import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {glassShops,glassStarts,glassStamp,glassParts,fitPart,assembled,glassStops,glassClear} from '../site/dist/districts/glasswalk.js';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {decode,obstructed,segments,slice} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const features=['10-2','11-2','11-3'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const data=read('courses'),{courses}=data;
const route=id=>restoreRoute(courses,{from:5,id});
const path=route('globewalk'),back=route('globewalkback'),trunk=connect(courses,5,8);
assert.deepEqual(path.points,route('platform').points.slice(0,path.points.length));
assert.deepEqual(path.points.at(-1),route('wangwalk').points[0]);
assert.deepEqual(path.points.slice().reverse(),back.points);
assert.equal(restoreRoute(courses,{from:7,id:'globewalk'}),null);
assert.equal(restoreRoute([],{from:5,id:'globewalkback'}),null);
assert(Math.abs(path.length-1607.03)<.01);
for(const [id] of glassStarts){
  const links=onward(data,...route(id).points.at(-1));
  assert(links.some(v=>v.id===(id==='globewalk'?'wangwalk':'ribbonwalkback')));
  assert(links.some(v=>v.id===(id==='globewalk'?'globewalkback':'globewalk')))
}
const names=r=>wayStops(r).map(s=>s.pin.title).filter(t=>glassStops.includes(t));
for(const r of [path,route('platform'),trunk,connect(courses,7,9)])assert.deepEqual(names(r),glassStops);
for(const r of [back,route('platformback'),connect(courses,9,7)])assert.deepEqual(names(r),glassStops.slice().reverse());
const visits=wayStops(trunk),section=visits.slice(visits.findIndex(v=>v.pin.title==='달고추 분식'),1+visits.findIndex(v=>v.pin.title==='왕십리 시계탑'));
const gaps=section.slice(1).map((s,j)=>Math.round(section[j].remaining-s.remaining));
assert.equal(gaps.length,8);assert(Math.max(...gaps)<=221);
let checks=0;
for(const q of glassShops){
  const {x,z,x0,z0,angle,at,building,count,bay,door,start,title}=q;
  const s=features.filter(f=>f.id===building).flatMap(f=>segments(f.p,true)).find(line=>line.x===x0&&line.z===z0);
  const t=(bay+.5)/count;
  assert(s&&Math.hypot(x0+t*s.dx-x,z0+t*s.dz-z)<.001,title);
  assert(Math.abs(s.dx*Math.sin(angle)+s.dz*Math.cos(angle))<.001);
  assert(Math.hypot(start[2]-door[0],start[3]-door[1])<q.pin.range);
  const nearby=slice(features,x-12,z-12,24);
  for(const a of [-.54,-.27,0,.27,.54])for(let j=1;j<=84;j++){
    const p=at(8.348*Math.sin(a)*j/84,8.348*Math.cos(a)*j/84);
    assert(!obstructed(nearby,...p,true),title+' lens '+p);checks++
  }
  for(let j=0;j<=90;j++){
    const p=at(.663-1.083*j/90,1.44+2.73*j/90);
    assert(glassClear(...p)&&!obstructed(nearby,...p),title+' door');checks++
  }
}
let samples=0;
for(const s of segments(path.points)){
  const block=slice(features,Math.min(s.x,s.x+s.dx)-1,Math.min(s.z,s.z+s.dz)-1,s.l+2);
  const n=Math.ceil(s.l/.1);
  for(let j=0;j<=n;j++){assert(!obstructed(block,s.x+j*s.dx/n,s.z+j*s.dz/n));samples++}
}
for(let mask=0;mask<64;mask++){
  const d={collection:['기존 도장'],charm:'새벽 고양이'},save=()=>true;
  const expected=glassShops.map((_,j)=>(mask>>j)&1);
  for(const [j,i] of [5,2,3,0,1,4].entries()){
    const before=structuredClone(d);assert(!fitPart(d,i,expected[i],()=>false));assert.deepEqual(d,before);
    assert(fitPart(d,i,expected[i],save));assert(fitPart(d,i,expected[i],save));
    assert.equal(assembled(glassParts(d)),j+1);assert.equal(d.collection.includes(glassStamp),j===5)
  }
  assert.deepEqual(glassParts(JSON.parse(JSON.stringify(d))),expected);
  assert(!fitPart(d,6,0,save));assert(!fitPart(d,0,2,save));
  assert(fitPart(d,2,1-expected[2],save));assert.equal(glassParts(d)[2],1-expected[2]);
  assert.deepEqual(d.collection,['기존 도장',glassStamp]);assert.equal(d.charm,'새벽 고양이')
}
console.log('PASS',samples,'walk samples,',checks,'door and lens samples, 64 combinations. Gaps',gaps)
