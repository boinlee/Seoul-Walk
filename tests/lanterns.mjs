// Test the two cuts against the route already used by saved city walks.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,connect,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {skyLamps,lampStops,lowered} from '../site/dist/districts/lanternpath.js';
import {lampFrames} from '../site/dist/districts/lanternprint.js';
import {hillWalls} from '../site/dist/districts/hillshops.js';
import {lanternShops} from '../site/dist/districts/lanternshops.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {decode,segments,slice,lineDistance,obstructed} from '../site/dist/districts/geography.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=read('courses'),{courses}=data,walk=id=>restoreRoute(courses,{from:7,id});
const a=walk('lanternwalk'),b=walk('lanternwalkback'),hill=walk('hillwalk');
assert.deepEqual(a.points,b.points.slice().reverse());
assert.equal(restoreRoute([],{from:7,id:a.id}),null);
assert.equal(restoreRoute(courses,{from:1,id:b.id}),null);
assert(Math.abs(a.length-841.948)<.001);
const gap=walk('threadwalk').points.length-1;
assert.deepEqual(a.points.slice(1),hill.points.slice(gap,gap+a.points.length-1));
assert.deepEqual(a.points[0],walk('threadwalk').points.at(-1));
assert.deepEqual(b.points[0],walk('cinemawalk').points[0]);
for(const [route,id] of [[a,'cinemawalk'],[b,'threadwalkback']]){
  const options=onward(data,...route.points.at(-1));
  assert(options.some(q=>q.id===id));
  assert(options.some(q=>q.id===(route===a?b:a).id))
}
for(const route of [a,b,connect(courses,7,9),connect(courses,9,7)]){
  const stops=wayStops(route).filter(q=>lampStops.includes(q.pin.title));
  assert.deepEqual(stops.map(q=>q.pin.title),route===b||route.from===9?lampStops.slice().reverse():lampStops);
  assert(stops.every(q=>q.gap<.001))
}
const features=['4-3','4-2','5-3','5-2'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const frontages=[...lanternShops.values(),...[...hillWalls.values()].flatMap(w=>w.goods.filter(g=>g.customSign))];
assert.equal(new Set(frontages.map(g=>g.name)).size,29);
for(const x of lanternShops.keys())assert(features.some(f=>f.booth?.ahyeon&&f.booth.x===x));
const path=segments(a.points);let samples=0;
for(const s of path){
  const near=features.filter(f=>f.x1<Math.max(s.x,s.x+s.dx)+2&&f.x2>Math.min(s.x,s.x+s.dx)-2&&
    f.z1<Math.max(s.z,s.z+s.dz)+2&&f.z2>Math.min(s.z,s.z+s.dz)-2);
  const n=Math.ceil(s.l/.1);
  for(let i=0;i<=n;i++)for(const width of [-.36,0,.36]){
    const x=s.x+s.dx*i/n+s.dz/s.l*width,z=s.z+s.dz*i/n-s.dx/s.l*width;
    assert(!obstructed(near,x,z),[x,z].join());samples++
  }
}
const file=readFileSync(new URL('../site/dist/assets/lanterns.glb',import.meta.url));
const pack=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)));
for(const e of skyLamps){
  for(const p of [e.spot,e.target])assert(path.some(s=>lineDistance(...p,s)<.0001));
  const [x,z]=e.target,near=slice(features,x-18,z-18,36);
  const mesh=pack.meshes.find(m=>m.name===e.model);
  const {POSITION,COLOR_0}=mesh.primitives[0].attributes;
  const points=pack.accessors[POSITION];
  assert(points.count>4000&&pack.accessors[COLOR_0].count===points.count);
  assert(5.63-.07+1.46*points.min[1]>3.43);
  assert(1.81-.07+1.04*points.min[1]>.2);
  assert(!obstructed(near,...e.at(-1.13,1.14)));
  for(let j=-44;j<=44;j++)for(const r of [7.2,9,11.5]){
    const angle=e.angle+j/100;
    assert(!obstructed(near,x+Math.sin(angle)*r,z+Math.cos(angle)*r,true))
  }
}
const show={from:0,to:1,start:2};
assert.equal(lowered(1,show),0);assert.equal(lowered(4,show),1);
const from=lowered(2.54,show),up={from,to:0,start:2.54};
assert.equal(lowered(2.54,up),from);assert(Math.abs(from-.5)<.0001);
assert.equal(lowered(4,up),0);assert.equal(lowered(4,null),0);
const photos=[...lampStops,lampStops[0],'별동물 등불 엽서'].map(place=>({place:place+' · 남빛'}));
assert.deepEqual(lampFrames(photos).map(row=>row.length),[2,1,1]);
console.log('PASS',a.length.toFixed(2),'m,',samples,'side and centre samples, 29 fitted shops, 3 GLB meshes, 801 lens positions')
