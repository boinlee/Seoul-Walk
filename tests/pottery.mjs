import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {decode,obstructed,segments,slice,lineDistance} from '../site/dist/districts/geography.js';
import {clay,validPot,potId,craftStops,fronts,forms,glazes,patterns,exhibition,wheel,teahouse,pots,galleryId} from '../site/dist/districts/ceramics.js';
import {exitDisplay,installationAt} from '../site/dist/districts/transfer.js';
import {connect} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=load('courses');
const walk=connect(courses,0,4),rows=['7-0','7-1'].flatMap(t=>decode(load(t)));
const route=segments(walk.points);
for(const [a,b] of [[0,4],[4,0]]){
  const names=wayStops(connect(courses,a,b)).map(s=>s.pin.title).filter(n=>craftStops.includes(n));
  assert.deepEqual(names,a===0?craftStops:[...craftStops].reverse())
}
const names=new Set(),addresses=new Set();
for(const [id,x,z,stores] of fronts){
  const f=rows.find(e=>e.kind==='b'&&e.id===id);
  assert(f&&!f.name&&!f.metro,id);
  const s=segments(f.p,true).find(v=>v.x===x&&v.z===z);
  assert(s&&s.l/stores.length>4.16,id);
  assert(!addresses.has([id,x,z].join()));addresses.add([id,x,z].join());
  for(const v of stores){
    const label=v.title||v;
    assert(!names.has(label),label);names.add(label);
    if(v.wall)assert.deepEqual(v.wall,[id,x,z,x+s.dx,z+s.dz])
  }
}
const clear=([x,z])=>assert(!obstructed(slice(rows,x-2,z-2,4),x,z),[x,z].join());
for(const store of [wheel,teahouse]){
  clear(store.door);clear(store.spawn);
  for(let j=0;j<24;j++){
    const [x,z]=store.spawn,[u,v]=store.door;
    clear([x+(u-x)*j/24,z+(v-z)*j/24])
  }
}
clear(exhibition.spot);clear(exhibition.at(2.35,8.373));
assert(Math.min(...route.map(s=>lineDistance(...exhibition.spot,s)))<.07);
for(let j=0;j<128;j++){
  const t=j*Math.PI/64;
  const at=exhibition.at(3.25*Math.sin(t),3.21+3.25*Math.cos(t));
  assert.equal(installationAt(...at),exhibition);clear(exitDisplay(...at))
}
const all=new Set();
for(let s=0;s<forms.length;s++)for(let i=0;i<patterns.length;i++)
  for(let k=0;k<glazes.length;k++)for(let r=0;r<=20;r++){
    const id=potId(s,i,k,r);assert(validPot(id));all.add(id);
    const {shape,art,tone,curve}=clay(id);assert.deepEqual([shape,art,tone,curve],[s,i,k,r])
  }
assert.equal(all.size,756);assert.deepEqual(pots({pottery:[Infinity,3,null,-1,'7',756,42]}),[3,42]);
assert.equal(pots({pottery:[...all]}).length,12);
assert.equal(galleryId({pottery:[2,4],displayPot:2}),2);
assert.equal(galleryId({pottery:[2,4],displayPot:1}),4);
let checks=0;
for(const s of route){
  const n=Math.ceil(s.l/.1),area=slice(rows,Math.min(s.x,s.x+s.dx)-1,Math.min(s.z,s.z+s.dz)-1,s.l+2);
  for(let i=0;i<=n;i++){
    const x=s.x+i*s.dx/n,z=s.z+i*s.dz/n;
    assert(!obstructed(area,x,z),[x,z].join());checks++
  }
}
console.log('PASS',addresses.size,'walls,',names.size,'names,',all.size,'shapes,',checks,'footway samples, 128 plinth exits');
