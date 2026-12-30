import {exhibits} from '../site/dist/districts/transfer.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cell,decode,slice,size,segments,obstructed,lineDistance,contains} from '../site/dist/districts/geography.js';
import {craftWalk} from '../site/dist/districts/yeonmu.js';
import {lakeWalk,skyViews,charts,inFrame} from '../site/dist/districts/ilgam.js';
import {lakeShopWalls} from '../site/dist/districts/ilgamshops.js';
import {craftWalls} from '../site/dist/districts/shoestreet.js';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {wayStops} from '../site/dist/waystops.js';
import {starWalk} from '../site/dist/districts/starwalk.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses'),route=lakeWalk(false),back=lakeWalk(true);
assert.deepEqual(back.points,route.points.slice().reverse());
assert(Math.abs(route.length-2466.22)<.01);
const main=segments(connect(courses,8,9).points);
assert.deepEqual(route.points[0],craftWalk(false).points.at(-1));
assert(main.some(s=>lineDistance(...route.points.at(-1),s)<.02));
for(const r of [route,back]){
  assert.deepEqual(restoreRoute(courses,{id:r.id,from:8}),r);
  assert.equal(restoreRoute(courses,{id:r.id,from:9}),null);
  assert.equal(r.grove.pins[2],r.points.at(-1));
  const all=wayStops(r);
  const stall=r===back?all[0]:all.at(-1);
  assert.equal(stall.pin.title,'별사탕 풍선');
  assert(stall.gap>92&&stall.gap<93);
  const stage=all.find(s=>s.pin.title==='건대입구역 고래극장');
  assert(stage&&stage.gap<.02);
  const stops=all.filter(s=>s!==stall&&s!==stage);
  const views=[exhibits[2],...skyViews,exhibits[3]];
  assert.deepEqual(stops.map(q=>q.pin.title),(r===back?views.reverse():views).map(v=>v.name));
  assert(stops.slice(1,-1).every(s=>s.gap<.01));
  assert([stops[0],stops.at(-1)].every(s=>s.gap>45&&s.gap<75))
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
const lake=near(15587,5540).find(f=>f.kind==='a'&&f.id===155000080);
assert(lake&&!contains(lake,15587,5540));
for(const {key,spot,target} of skyViews){
  assert(inFrame(...spot));
  assert(!obstructed(near(...spot),...spot));assert(contains(lake,...target));
  const stars=charts[key];
  for(const [i,[u,v]] of stars.entries())for(const [x,y] of stars.slice(i+1)){
    assert(Math.hypot((x-u)*2.29,(y-v)*1.97)>36,'touch overlap in '+key)
  }
}
const posts=[];
const stub=new Proxy({wall:(x,z)=>posts.push([x,z])},{get:(o,key)=>o[key]||(()=>{})});
starWalk(stub,tiles.get('15-5'),()=>true,[]);
assert(posts.length>30);
for(const s of segments(route.points)){
  const n=Math.ceil(s.l/.1);
  for(let i=0;i<=n;i++){
    const x=s.x+i/n*s.dx,z=s.z+i/n*s.dz;
    assert(!obstructed(near(x,z),x,z),'blocked at '+x+','+z);
    assert(posts.every(([a,b])=>Math.hypot(a-x,b-z)>1.9));checks++
  }
}
for(const {id,x,z,list} of lakeShopWalls.values()){
  assert(!craftWalls.has(id));
  const b=near(x,z).find(f=>f.kind==='b'&&f.id===id);
  const side=b&&segments(b.p,true).find(s=>s.x===x&&s.z===z);
  assert(side&&!b.metro&&side.l/list.length>4.7,'wall '+id)
}
const names=[...lakeShopWalls.values()].flatMap(r=>r.list.map(t=>t.slice(1)));
assert.equal(new Set(names).size,names.length);assert.equal(names.length,185);
console.log('PASS',route.length.toFixed(2),'m',{checks,posts:posts.length,walls:lakeShopWalls.size,shops:names.length});
