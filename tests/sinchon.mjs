import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sinchonWalk,bookshop,sinchonStarts} from '../site/dist/districts/sinchon.js';
import {campusShops} from '../site/dist/districts/campus.js';
import {murals,muralStarts} from '../site/dist/districts/campusart.js';
import {cell,decode,slice,size,segments,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {wayStops} from '../site/dist/waystops.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const [route,back]=['sinchon','sinchonback'].map(id=>sinchonWalk(courses,id));
assert.deepEqual(route.points.slice().reverse(),back.points);
assert(route.length>1143&&route.length<1144);
const city=connect(courses,7,1),path=segments(city.points);
for(const r of [route,back]){
  assert.deepEqual(restoreRoute(courses,{id:r.id,from:7}),r);
  assert(!restoreRoute(courses,{id:r.id,from:1}));
  assert(sinchonStarts.some(([key])=>key===r.id));
  assert.deepEqual(r.grove.pins.at(-1),r.points.at(-1));
  assert.equal(r.from,r.to);
  assert(wayStops(r).some(s=>s.pin.title===bookshop.title));
  for(const point of r.points)assert(path.some(s=>lineDistance(...point,s)<.00001))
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
function free(x,z){
  assert(!obstructed(near(x,z),x,z),'blocked at '+x+','+z);count++
}
for(const s of segments(route.points)){
  const n=Math.ceil(s.l/.12);
  for(let i=0;i<=n;i++)free(s.x+i/n*s.dx,s.z+i/n*s.dz)
}
for(const [x,z] of [bookshop.spawn,bookshop.door,...murals.map(c=>c.spot)])free(x,z);
const [x,z,yaw]=bookshop.spawn;
for(let i=0;i<=60;i++)free(x-i*.1*Math.sin(yaw),z-i*.1*Math.cos(yaw));
function segment(id,x,z){
  const f=near(x,z).find(f=>f.kind==='b'&&f.id===id);
  assert(f,'missing wall '+id);
  const sides=segments(f.p,true);
  const s=sides.find(s=>s.x===x&&s.z===z);
  assert(s,'changed wall '+id);
  const sign=Math.sign(sides.reduce((a,s)=>a+s.x*s.dz-s.dx*s.z,0));
  return {...s,nx:sign*s.dz/s.l,nz:-sign*s.dx/s.l}
}
for(const {wall,target:[x,z],spot:[a,b],key,name} of murals){
  const s=segment(...wall);
  assert(Math.hypot(x-s.x-s.dx/2,z-s.z-s.dz/2)<.0001);
  assert(s.nx*(a-x)+s.nz*(b-z)>4);
  assert(muralStarts.some(([k])=>key===k));
  assert(wayStops(city).some(p=>p.pin.title===name));
  for(let t=0;t<.93;t+=.01)free(a+t*(x-a),b+t*(z-b))
}
const shops=campusShops.flatMap(s=>s.units);
assert.equal(new Set(shops.map(v=>v.slice(1))).size,70);
assert.equal(shops.length,70);
for(const {id,x,z,units} of campusShops){
  const s=segment(id,x,z);
  assert(s.l/units.length>4.7);
  if(units.includes('books'))assert.deepEqual([x,z,x+s.dx,z+s.dz],bookshop.wall)
}
console.log('PASS 신촌',route.length.toFixed(2),'m',{count,tiles:tiles.size,cells:cells.size,shops:shops.length,walls:campusShops.length});
