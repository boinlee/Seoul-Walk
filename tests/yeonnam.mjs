import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {yeonWalk,cats,catStarts} from '../site/dist/districts/yeonpath.js';
import {cell,decode,slice,size,segments,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const route=yeonWalk(),back=yeonWalk(true),{courses,points}=read('courses');
assert.deepEqual(route.points.slice().reverse(),back.points);
assert(route.length>1492&&route.length<1493&&Math.abs(route.length-back.length)<1e-6);
assert(Math.hypot(route.points[0][0]-points[7][0],route.points[0][1]-points[7][1])<.071);
for(const r of [route,back]){
  assert.deepEqual(restoreRoute(courses,{id:r.id,from:7}),r);
  assert(!restoreRoute(courses,{id:r.id,from:8}));
  assert.equal(r.grove.area,'연남동');
  assert.deepEqual(r.grove.pins.at(-1),r.points.at(-1))
}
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
for(const c of cats){
  assert(segments(route.points).some(s=>lineDistance(...c.spot,s)<.2));
  assert(catStarts.some(([key])=>key===c.key));
  for(const [x,z] of [c.target,c.spawn,c.spot]){
    assert(!obstructed(near(x,z),x,z),'blocked '+c.name+' at '+x+','+z)
  }
}
const [x,z]=route.points.at(-1);
assert(Math.hypot(x-2356.38,z-3084.26)<4.65);
assert(!obstructed(near(x,z),2356.38,3084.26));
console.log('연남동',route.length.toFixed(2)+' m',{count,tiles:tiles.size,cells:cells.size})
