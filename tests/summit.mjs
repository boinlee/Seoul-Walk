// Anchors, scale and access on the packaged map, independent of WebGL.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {decode,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {landmarks} from '../site/dist/districts/views.js';
const read=name=>readFileSync(new URL('../site/dist/assets/'+name,import.meta.url));
const map=decode(JSON.parse(read('seoul/7-4.json')));
const [x,z]=JSON.parse(read('seoul/courses.json')).points[3];
const anchored=map.filter(f=>f.summit);
assert.equal(anchored.length,3);
for(const [type,a,b] of [['pavilion',7743.55,4255],['beacon',7732.73,4210.98],['mast',7725.5,4311.4]]){
  const f=anchored.find(f=>f.summit===type);
  assert(f&&obstructed([f],a,b),type);
  assert(Math.hypot(f.cx-a,f.cz-b)<.3)
}
const file=read('palgakjeong.glb');
assert.equal(file.subarray(0,4).toString(),'glTF');
assert.equal(file.readUInt32LE(8),file.length);
assert(file.length<1024*1024);
const {meshes,accessors}=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)));
assert.equal(meshes.length,3);
const positions=meshes.map(m=>accessors[m.primitives[0].attributes.POSITION]);
assert(Math.max(...positions.map(p=>p.max[1]))>6.5);
assert(Math.min(...positions.map(p=>p.min[1]))>-.02);
let checks=0,last=[x,z];
for(const name of ['남산팔각정','남산 봉수대']){
  const {spot:[a,b],radius}=landmarks.find(v=>v.name===name);
  // The beacon marker is an OSM information node beside the footway.
  // A walker on the mapped centre line must be inside the photo radius.
  const distance=Math.min(...map.filter(f=>f.kind==='r').flatMap(f=>f.lines.map(s=>lineDistance(a,b,s))));
  assert(distance<radius);
  if(name==='남산 봉수대')assert.deepEqual([a,b],[7731.9,4220.3]);
  else assert(distance<.025);
  for(let j=1;j<=220;j++){
    const r=j/220;
    assert(!obstructed(map,last[0]*(1-r)+a*r,last[1]*(1-r)+b*r));checks++
  }
  last=[a,b]
}
console.log('PASS ·',anchored.length,'summit landmarks,',file.length,'bytes,',checks,'approach samples')
