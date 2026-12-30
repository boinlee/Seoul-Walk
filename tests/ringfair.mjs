import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {ringFair,ringStart,ringHit,ringSight,ringStamp,friends,sweep,caught,arc,airtime,ringRadius,tube,post,reward,won,ringCount} from '../site/dist/districts/ringfair.js';
import {fairWindows,columns} from '../site/dist/districts/fairlane.js';
import {decode,lineDistance,obstructed,segments,slice} from '../site/dist/districts/geography.js';
import {glance,installationAt,exitDisplay} from '../site/dist/districts/transfer.js';
import {restoreRoute,connect} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses'),features=decode(read('12-3'));
const path=id=>restoreRoute(courses,{from:5,id});
const a=path('campuswalk'),b=path('campuswalkback');
assert.deepEqual(a.points,b.points.slice().reverse());
assert(Math.abs(a.length-552.401)<.01);
for(const walk of [a,b,path('campusbank'),connect(courses,5,8),connect(courses,8,5),connect(courses,7,9)]){
  const list=wayStops(walk).filter(v=>v.pin.title===ringFair.name);
  assert.equal(list.length,1);assert(list[0].gap<.001);assert.deepEqual(list[0].pin.aim,ringFair.target)
}
assert.deepEqual(ringStart.slice(2,4),ringFair.spot);
assert.equal(installationAt(...ringFair.target),ringFair);
assert(!ringHit(...exitDisplay(...ringFair.target)));
assert(ringSight(12747.76,3794.28));
const names=new Set();
for(const [id,x,z,row] of fairWindows){
  const g=features.find(v=>v.kind==='b'&&v.id===id);
  const s=segments(g.p,true).find(s=>s.x===x&&s.z===z);
  assert(s&&s.l/row.length>=4.9);
  for(const [n] of row){assert(!names.has(n));names.add(n)}
}
const near=slice(features,12667,3721,153),roads=near.filter(f=>f.kind==='r');
const room=(x,z)=>Math.min(...roads.map(f=>Math.min(...f.lines.map(s=>lineDistance(x,z,s)))-f.width/2));
for(const [x,z] of columns){
  assert(room(x,z)>.96,[x,z,room(x,z)].join());assert(!obstructed(features,x,z))
}
for(let i=-50;i<=50;i++)for(let j=-22;j<=22;j++){
  const [x,z]=ringFair.at(i/10,j/10);
  assert(room(x,z)>2);
  if(!ringHit(x,z))assert(!obstructed(near,x,z));
  assert(!near.some(f=>f.kind==='b'&&x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2))
}
let samples=0;
for(const s of segments(a.points)){
  const f=slice(features,s.x-90,s.z-90,180),n=Math.ceil(s.l/.09);
  for(let i=0;i<=n;i++)for(const d of [-.36,0,.36]){
    const x=s.x+s.dx*i/n+d*s.dz/s.l,z=s.z+s.dz*i/n-d*s.dx/s.l;
    assert(!obstructed(f,x,z),x+','+z);
    assert(columns.every(([u,v])=>Math.hypot(u-x,v-z)>1.62));samples++
  }
}
assert(Math.abs(glance(12732,3784,9.7,7.3))>.18);
assert.equal(glance(12765.3,3815.9,-.2,3.1),0);
const d={collection:['기존 기록']};
for(const [i,[,u]] of friends.entries()){
  assert.equal(caught(u),i);assert.equal(caught(u+ringRadius-tube-post+.01),-1);
  const shot={start:20,u},[x,y,z]=arc(shot,shot.start+airtime);
  assert(Math.abs(x-u)<.001&&Math.abs(z-1.17)<.001&&Math.abs(y-1.02)<.001);
  assert(arc(shot,shot.start+airtime/2)[1]>2.4);
  assert(Array.from({length:600},(_,k)=>sweep(k/60)).some(v=>caught(v)===i));
  const before=structuredClone(d);
  assert(!reward(d,i,()=>false));assert.deepEqual(d,before);
  assert(reward(d,i,()=>true));assert(won(d,i));assert.equal(ringCount(d),i+1);
  assert(reward(d,i,()=>assert.fail('duplicate saved')))
}
assert.deepEqual(d.collection,['기존 기록',ringStamp]);
assert(!reward(d,-1,()=>true));assert.equal(ringCount({starRings:-1}),0);
const glb=readFileSync(new URL('../site/dist/assets/fair.glb',import.meta.url));
const data=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
for(const name of ['Duck','Kitten','Penguin']){
  const {POSITION,COLOR_0}=data.meshes.find(m=>m.name===name).primitives[0].attributes;
  assert(data.accessors[POSITION].count>2600);
  assert.equal(data.accessors[POSITION].count,data.accessors[COLOR_0].count)
}
console.log('PASS',samples,'walking samples,',columns.length,'columns,',names.size,'shops, 3 Blender animals, aim, toss, deduplication and quota rollback')
