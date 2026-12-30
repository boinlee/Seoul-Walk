import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cell,decode,slice,size,segments,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {craftWalk,cobbler,umbrellas,along} from '../site/dist/districts/yeonmu.js';
import {craftWalls} from '../site/dist/districts/shoestreet.js';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {wayStops} from '../site/dist/waystops.js';
import {leather,laces,shoeName,pairs,worn} from '../site/dist/shoes.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses'),route=craftWalk(false),back=craftWalk(true);
assert.deepEqual(back.points,route.points.slice().reverse());
assert(Math.abs(route.length-1668.41)<.01);
const city=connect(courses,8,9),main=segments(city.points);
assert.deepEqual(route.points[0],city.points[0]);
for(const v of route.points.slice(6))assert(main.some(s=>lineDistance(...v,s)<.11));
assert(!main.some(s=>lineDistance(...umbrellas.spot,s)<180));
for(const r of [route,back]){
  assert.deepEqual(restoreRoute(courses,{id:r.id,from:8}),r);
  assert.equal(restoreRoute(courses,{id:r.id,from:9}),null);
  assert.equal(r.grove.pins[2],r.points.at(-1));
  for(const name of [umbrellas.name,cobbler.title,'아차산로 고가길'])
    assert(wayStops(r).some(q=>q.pin.title===name&&q.gap<3));
}
assert(wayStops(city).some(s=>s.pin.title===cobbler.title));
const tiles=new Map(),cells=new Map();
function near(x,z){
  const id=Math.floor(x/size)+'-'+Math.floor(z/size);
  if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
  const a=Math.floor(x/cell)*cell,b=Math.floor(z/cell)*cell,key=a+'/'+b;
  if(!cells.has(key))cells.set(key,slice(tiles.get(id),a,b,cell));
  return cells.get(key)
}
let checks=0;
const posts=[0,5,10,15,20,22].flatMap(i=>[-1,1].map(s=>along(52+i*4.154,s*8.32)));
function free(x,z){
  assert(!obstructed(near(x,z),x,z),'blocked at '+x+','+z);
  assert(posts.every(([a,b])=>Math.hypot(a-x,b-z)>.52));
  checks++
}
for(const s of segments(route.points)){
  const n=Math.ceil(s.l/.1);
  for(let i=0;i<=n;i++)free(s.x+i/n*s.dx,s.z+i/n*s.dz)
}
for(const [x,z] of posts)assert(!obstructed(near(x,z),x,z));
const [px,pz,angle]=cobbler.spawn;
for(let i=0;i<=54;i++)free(px-Math.sin(angle)*i*.1,pz-Math.cos(angle)*i*.1);
free(...cobbler.door);free(...umbrellas.spot);
for(const {id,x,z,list} of craftWalls.values()){
  const b=near(x,z).find(f=>f.kind==='b'&&f.id===id);
  const side=b&&segments(b.p,true).find(s=>s.x===x&&s.z===z);
  assert(side&&side.l/list.length>4.7,'wall '+id);
  if(list.includes('@'+cobbler.title)){
    const [u,v]=cobbler.door;
    assert(Math.abs(Math.hypot(side.x+side.dx/2-u,side.z+side.dz/2-v)-1.53)<.01)
  }
}
const names=[...craftWalls.values()].flatMap(r=>r.list.map(t=>t.slice(1)));
assert.equal(new Set(names).size,names.length);assert.equal(names.length,141);
assert(names.includes(cobbler.title));
const index=Array.from({length:leather.length*laces.length},(_,i)=>i);
assert.equal(new Set(index.map(i=>shoeName(i).title)).size,20);
assert.deepEqual(pairs({shoes:[...index,-1,20,0,1,'2',null,1.3]}),index);
assert.equal(worn({shoes:'broken',wearing:2}),null);
assert.equal(worn({shoes:[1,4],wearing:3}),null);
assert.equal(worn({shoes:[0,3],wearing:0}),0);
console.log('PASS',route.length.toFixed(2),'m',{checks,posts:posts.length,walls:craftWalls.size,shops:names.length,pairs:index.length});
