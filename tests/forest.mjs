import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {forestWalk,mirror,lake} from '../site/dist/districts/forestpath.js';
import {cell,decode,slice,size,segments,obstructed,unpack,lineDistance,contains} from '../site/dist/districts/geography.js';
import {restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const route=forestWalk(),back=forestWalk(true),{courses}=read('courses');
assert.deepEqual(route.points.slice().reverse(),back.points);
assert(route.length>1500&&Math.abs(route.length-back.length)<1e-6);
for(const r of [route,back]){
  assert.deepEqual(restoreRoute(courses,{id:r.id,from:8}),r);
  assert(!restoreRoute(courses,{id:r.id,from:4}));
  assert(r.points.some(p=>p.join()===mirror.join()))
}
const main=segments(unpack(courses.find(([a,b])=>a===5&&b===8)[3]));
assert(main.some(s=>lineDistance(...route.points[0],s)<.25));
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
for(const [x,z] of [[12446.9,5073.1],[12231.5,5015.6]]){
  assert(near(x,z).some(f=>f.kind==='a'&&contains(f,x,z)));
  assert(obstructed(near(x,z),x,z))
}
assert(obstructed(near(...lake).filter(f=>!f.bridge),...lake));
console.log('서울숲',route.length.toFixed(2)+' m',{count,tiles:tiles.size,cells:cells.size})
