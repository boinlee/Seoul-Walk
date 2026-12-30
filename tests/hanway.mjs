import {exhibits} from '../site/dist/districts/transfer.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cell,decode,slice,size,segments,obstructed,contains} from '../site/dist/districts/geography.js';
import {craftWalk} from '../site/dist/districts/yeonmu.js';
import {lakeWalk} from '../site/dist/districts/ilgam.js';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {wayStops} from '../site/dist/waystops.js';
import {riverScenes,onSpan} from '../site/dist/districts/jamsilway.js';
import {lampSpans} from '../site/dist/districts/riverlights.js';
import {studios,songpaWindows} from '../site/dist/districts/songpa.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=read('courses'),{courses}=data;
const craft=craftWalk(false).points,lake=lakeWalk(false).points,main=connect(courses,8,9).points;
const start=main.findIndex(([x,z])=>x===lake.at(-1)[0]&&z===lake.at(-1)[1]);
assert(start>0);assert.deepEqual(craft.at(-1),lake[0]);
const tail=main.slice(start),full=[...craft,...lake.slice(1),...tail.slice(1)];
for(const [id,from,plan,metres,count] of [['hanwalk',9,tail,3551.59,16],['eastramble',8,full,7686.22,30]]){
  const f=restoreRoute(courses,{from,id}),r=restoreRoute(courses,{from:9,id:id+'back'});
  assert.deepEqual(f.points,plan);assert.deepEqual(r.points,plan.slice().reverse());
  assert.equal(restoreRoute(courses,{from:7,id}),null);
  assert.equal(restoreRoute(courses,{from:8,id:id+'back'}),null);
  assert(Math.abs(f.length-metres)<.01&&Math.abs(r.length-metres)<.01);
  const stops=wayStops(f);assert.equal(stops.length,count);
  assert(stops.some(v=>v.pin.title==='자양 달빵집'&&v.gap<4));
  const titles=stops.map(a=>a.pin.title);assert.deepEqual(wayStops(r).map(a=>a.pin.title),titles.slice().reverse());
  if(id==='eastramble')for(const v of exhibits.slice(2))assert(stops.find(s=>s.pin.title===v.name).gap<75);
  for(const v of riverScenes)assert(stops.find(s=>s.pin.title===v.name).gap<.01);
  for(const v of studios)assert(stops.find(s=>s.pin.title===v.title).gap<3.2)
}
// Test each local transfer at the packed endpoint and a few steps away.
// A neighbouring shop or a rounded map label must not offer a false join.
for(const [here,ids] of [
  [craft[0],['yeonmu','eastramble']],
  [lake[0],['yeonmuback','ilgam']],
  [lake.at(-1),['ilgamback','hanwalk']],
  [main.at(-1),['hanwalkback','eastrambleback']]
]){
  const links=onward(data,...here);
  assert.equal(new Set(links.map(t=>t.id)).size,links.length);
  for(const id of ids){
    const w=links.find(t=>t.id===id);assert(w,id);
    assert.deepEqual(w.points[0],here);
    assert.deepEqual(restoreRoute(courses,{id,from:w.from}),w);
    assert(!onward(data,here[0]+2,here[1]).some(t=>t.id===id))
  }
}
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
walk(tail);
const courseSamples=checks;
for(let i=40;i<=6760;i++){
  for(const side of [-1,1]){
    open(...onSpan(i/10,side*.64));
    const [x,z]=onSpan(i/10,side*1.05);
    assert(obstructed(near(x,z),x,z),'rail at '+i/10)
  }
}
for(const [d,extent,lo,hi] of [[54,6,5,14],[548,22,3,28]]){
  for(let u=d-extent;u<=d+extent;u++)for(let v=lo;v<=hi;v++){
    const [x,z]=onSpan(u,v),fs=near(x,z);
    assert(fs.some(f=>f.kind==='a'&&contains(f,x,z))&&obstructed(fs,x,z))
  }
}
for(const d of lampSpans)for(const u of [54,222.5,548])assert(Math.abs(d-u)>15);
assert.equal(lampSpans.filter(d=>(d-6)%48===0).length,12);
assert.equal(songpaWindows.length,87);assert.equal(new Set(songpaWindows.map(v=>v.title)).size,87);
for(const plot of songpaWindows){
  const x=plot.x/10,z=plot.z/10;
  assert(plot.title&&near(x,z).some(f=>f.booth?.songpa&&f.booth.x===x&&f.booth.z===z))
}
for(const {door,spawn,m,n,title} of studios){
  const [host]=songpaWindows.filter(q=>q.m===m);
  assert.equal(host.n,n);assert.equal(host.title,title);walk([spawn.slice(0,2),door]);
  assert(Math.hypot(door[0]-spawn[0],door[1]-spawn[1])<4.65)
}
console.log('PASS 4 restored walks',{courseSamples,checks,railSamples:6721*2,signs:songpaWindows.length});
