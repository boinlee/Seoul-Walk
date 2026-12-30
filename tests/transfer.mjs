import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {decode,obstructed,lineDistance,segments} from '../site/dist/districts/geography.js';
import {exhibits,exitDisplay,installationAt,glance,jellyPosts} from '../site/dist/districts/transfer.js';
import {fronts,walls} from '../site/dist/districts/platforms.js';
import {wayStops} from '../site/dist/waystops.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const tiles=['10-2','11-2','11-3','12-3','13-4','13-5','14-5','15-5','15-6','14-6'];
const all=tiles.flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const edges=new Map();
for(const b of all)if(b.kind==='b'&&!b.booth&&!b.metro)for(const s of segments(b.p,true))
  edges.set([b.id,s.x,s.z].join(':'),s);
const names=[];
for(const [key,row] of walls){
  const s=edges.get(key);assert(s,key);
  assert(s.l/row.stores.length>4,key);
  for(const item of row.stores){assert(item.item&&item.caption);names.push(item.name)}
}
assert.equal(walls.size,fronts.length);assert.equal(new Set(names).size,names.length);
assert.equal(names.length,254);
assert.equal(names.filter(n=>n==='꽃열차 화원').length,1);
assert.equal(fronts.filter(f=>f[0]===6283100).reduce((v,f)=>v+f[3],0),14);
let checks=0;
for(const [id,from,to,len] of [['platform',5,8,2873.16],['aquarium',8,9,2951.07]]){
  const forward=restoreRoute(courses,{id,from}),back=restoreRoute(courses,{id:id+'back',from});
  assert.deepEqual([...forward.points].reverse(),back.points);
  assert(Math.abs(forward.length-len)<.01);
  assert.equal(restoreRoute(courses,{id,from:to}),null);
  const trunk=connect(courses,from,to);
  const start=trunk.points.findIndex(q=>q[0]===forward.points[0][0]&&q[1]===forward.points[0][1]);
  assert.deepEqual(forward.points,trunk.points.slice(start,start+forward.points.length));
  const outbound=wayStops(forward).map(s=>s.pin.title);
  assert.equal(outbound.length,id==='platform'?14:13);
  if(id==='platform')assert.deepEqual(outbound.slice(8,14),['왕십리 시계탑','왕십리 별빛정원','행당 별빛 재봉소','종이별 작업실','마조로 종이극장','행당동 필름 골목']);
  if(id==='aquarium')assert.deepEqual(outbound.slice(9,12),['별사탕 풍선','수박 한 조각','나루 한지등']);
  assert.deepEqual(wayStops(back).map(s=>s.pin.title),outbound.reverse());
  const lines=segments(forward.points);
  for(const s of lines){
    const near=all.filter(f=>f.x2>=Math.min(s.x,s.x+s.dx)-2&&f.x1<=Math.max(s.x,s.x+s.dx)+2&&
      f.z2>=Math.min(s.z,s.z+s.dz)-2&&f.z1<=Math.max(s.z,s.z+s.dz)+2);
    const count=Math.ceil(s.l/.10);
    for(let j=0;j<=count;j++){
      const x=s.x+s.dx*j/count,z=s.z+s.dz*j/count;
      assert(!obstructed(near,x,z),'walk '+id+' '+x+','+z);
      const delta=glance(x,z,s.dx,s.dz);
      assert(Number.isFinite(delta)&&Math.abs(delta)<=.8661);checks++
    }
  }
  for(const scene of exhibits.filter(e=>outbound.includes(e.name))){
    assert(Math.min(...lines.map(s=>lineDistance(...scene.spot,s)))<.01);
    assert.deepEqual(exitDisplay(...scene.spot),scene.spot);
    if(!scene.depth)continue;
    assert.equal(installationAt(...scene.target),scene);
    assert(!obstructed(all,...exitDisplay(...scene.target)));
    for(let j=0;j<=48;j++){
      const phi=j*Math.PI/24;
      const u=scene.index?scene.depth*Math.cos(phi):Math.sign(Math.cos(phi))*scene.span;
      const v=scene.depth*Math.sin(phi);
      const x=scene.target[0]+(u*scene.c+v*scene.s)*1.02,z=scene.target[1]+(v*scene.c-u*scene.s)*1.02;
      assert(!obstructed(all,x,z),scene.key+' rim '+j);
      assert(all.filter(f=>f.kind==='r').every(f=>f.lines.every(s=>lineDistance(x,z,s)>f.width/2)),scene.key+' pavement '+j)
    }
  }
}
for(const p of jellyPosts){
  assert(installationAt(...p));assert(!obstructed(all,...exitDisplay(...p)));
  assert(all.filter(f=>f.kind==='r').every(f=>f.lines.every(s=>lineDistance(...p,s)>f.width/2+.21)),String(p))
}
console.log('PASS',checks,'positions, 2 reversible trails,',fronts.length,'walls,',names.length,'shops,',jellyPosts.length,'posts')
