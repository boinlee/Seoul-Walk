import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,segments,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {marketWalk,garlands,typewriter,signMakers,silkPosts,leaveKeys,onKeys} from '../site/dist/districts/bangsan.js';
import {pressWalls,wallKey} from '../site/dist/districts/presswalls.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const tiles=['7-2','8-2','9-2'].map(id=>[...decode(read(id)),...marketLayer(id)]);
const all=tiles.flat(),f=marketWalk(false),r=marketWalk(true),main=connect(courses,5,8);
const lines=segments(f.points),trunk=segments(main.points);
assert(Math.abs(f.length-2613.78)<.01);
assert.deepEqual(f.points[0],main.points[0]);assert.deepEqual(f.points.at(-1),[9686.06,2703.99]);
assert(Math.min(...trunk.map(s=>lineDistance(...f.grove.pins[1],s)))>190);
assert.deepEqual(f.points.slice().reverse(),r.points);
for(const route of [f,r]){
  assert.deepEqual(restoreRoute(courses,{from:5,id:route.id}),route);
  assert.equal(restoreRoute(courses,{from:8,id:route.id}),null)
}
const outward=wayStops(f);
assert.deepEqual(wayStops(r).map(q=>q.pin.title),outward.map(q=>q.pin.title).reverse());
assert.equal(outward.length,10);
for(const v of [...garlands,typewriter]){
  const stop=outward.find(q=>q.pin.title===v.name);assert(stop&&stop.gap<.15,v.name);
  assert(!obstructed(all,...v.spot),v.name)
}
let checks=0;
function inspect(edges){
  for(const s of edges){
    const near=all.filter(o=>o.x1<=Math.max(s.x,s.x+s.dx)+1&&o.x2>=Math.min(s.x,s.x+s.dx)-1&&
      o.z1<=Math.max(s.z,s.z+s.dz)+1&&o.z2>=Math.min(s.z,s.z+s.dz)-1);
    const n=Math.ceil(s.l/.10);
    for(let i=0;i<=n;i++){
      const x=s.x+s.dx*i/n,z=s.z+s.dz*i/n;
      assert(!obstructed(near,x,z),'blocked at '+x+','+z);checks++
    }
  }
}
inspect(lines);
const sampled=checks;
const fronts=new Map();
for(const b of all)if(b.kind==='b')for(const s of segments(b.p,true))fronts.set(wallKey(b.id,s.x,s.z),s);
const names=[];
for(const [key,row] of pressWalls){
  const s=fronts.get(key);assert(s&&s.l/row.windows.length>4.44,'wall '+key);
  for(const q of row.windows){assert(q.item&&q.name);names.push(q.name)}
}
assert.equal(names.length,253);assert.equal(new Set(names).size,names.length);
for(const m of signMakers){
  const s=fronts.get(wallKey(m.id,m.x,m.z));
  assert(s&&s.l>19);
  assert(Math.hypot(...m.at(0,0).map((v,i)=>v-[s.x+s.dx/2,s.z+s.dz/2][i]))<.01);
  inspect(segments([m.spawn.slice(0,2),m.door]));
  assert(Math.hypot(m.door[0]-m.spawn[0],m.door[1]-m.spawn[1])<4.65);
  assert(outward.find(q=>q.pin.title===m.title).gap<6.4)
}
for(const p of silkPosts){
  assert(!obstructed(all,...p));
  assert(lines.every(s=>lineDistance(...p,s)>1.31));
  assert(!obstructed(all,...leaveKeys(...p)));
  assert(all.filter(o=>o.kind==='r'&&o.type===0).every(o=>o.lines.every(s=>lineDistance(...p,s)>o.width/2)))
}
assert(onKeys(...typewriter.target));
assert(!obstructed(all,...leaveKeys(...typewriter.target)));
assert.deepEqual(leaveKeys(...typewriter.spot),typewriter.spot);
console.log('PASS two directions',{metres:f.length.toFixed(2),sampled,checks,posts:silkPosts.length,shops:names.length,walls:pressWalls.size});
