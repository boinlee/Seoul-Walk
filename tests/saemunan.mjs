import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {historicWalk,studio,districtStarts} from '../site/dist/districts/saemunan.js';
import {historicViews,tram,tramHit,clearTram,isGate} from '../site/dist/districts/historyplots.js';
import {cell,decode,slice,size,segments,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const [route,back,alley,returnAlley]=['saemunan','saemunanback','donuimun','donuimunback'].map(id=>historicWalk(courses,id));
assert.deepEqual(route.points.slice().reverse(),back.points);
assert(route.length>2121&&route.length<2122);
assert(alley.length>118&&alley.length<120);
const path=segments(route.points);
assert.deepEqual(returnAlley.points,alley.points.slice().reverse());
for(const r of [route,back,alley,returnAlley]){
  assert.deepEqual(restoreRoute(courses,{id:r.id,from:1}),r);
  assert(!restoreRoute(courses,{id:r.id,from:7}));
  assert(districtStarts.some(([key])=>key===r.id));
  assert.deepEqual(r.grove.pins.at(-1),r.points.at(-1))
}
for(const point of alley.points)assert(path.some(s=>lineDistance(...point,s)<.00001));
const [a,b]=alley.points.at(-1);
assert(Math.hypot(a-studio.door[0],b-studio.door[1])<2);
const tiles=new Map(),cells=new Map();
function near(x,z){
  const id=Math.floor(x/size)+'-'+Math.floor(z/size);
  if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
  const a=Math.floor(x/cell)*cell,b=Math.floor(z/cell)*cell,key=a+'/'+b;
  if(!cells.has(key))cells.set(key,slice(tiles.get(id),a,b,cell));
  return cells.get(key)
}
let count=0;
for(const s of segments(route.points)){
  const n=Math.ceil(s.l/.12);
  for(let i=0;i<=n;i++){
    const x=s.x+i/n*s.dx,z=s.z+i/n*s.dz;
    assert(!obstructed(near(x,z),x,z),'blocked at '+x+','+z);count++
  }
}
for(const [x,z] of [studio.spawn,studio.door,...historicViews.map(c=>c.spot)]){
  assert(!obstructed(near(x,z),x,z),'blocked at '+x+','+z)
}
const [x,z,angle]=tram;
assert(tramHit(x,z)&&obstructed(near(x,z),x,z));
let exits=0;
for(let u=-6;u<=6;u+=.5)for(let v=-1.5;v<=1.5;v+=.5){
  const a=x+u*Math.cos(angle)+v*Math.sin(angle),b=z-u*Math.sin(angle)+v*Math.cos(angle);
  assert(tramHit(a,b));
  const [i,j]=clearTram(a,b);assert(!obstructed(near(i,j),i,j));exits++
}
const gate=near(6150.75,2272.3).find(isGate);
assert(gate&&obstructed(near(gate.cx,gate.cz),gate.cx,gate.cz));
console.log('새문안길',route.length.toFixed(2),'m',alley.length.toFixed(2),'m',{count,tiles:tiles.size,cells:cells.size,exits})
