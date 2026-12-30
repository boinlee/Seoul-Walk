import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {railGarden,flowerStart} from '../site/dist/districts/railgarden.js';
import {decode,lineDistance,obstructed} from '../site/dist/districts/geography.js';
const features=decode(JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/2-3.json',import.meta.url))));
const roads=features.filter(f=>f.kind==='r'&&f.x1<2500&&f.x2>2440&&f.z1<3730&&f.z2>3660);
const walls=[],stalls=[],exits=[];
const kit=()=>({
  stalls,walls,wall(x,z,w,d){walls.push([x-w/2,z-d/2,x+w/2,z+d/2])},
  box(){},cyl(){},rod(){},pool(){},sign(){},glow(){},ball(){}
});
for(let i=50;i<=52;i++)for(let j=76;j<=77;j++){
  const k=kit();
  railGarden(k,(x,z)=>Math.floor(x/48)===i&&Math.floor(z/48)===j,[]);
  if(k.restoreStart)exits.push(k.restoreStart)
}
assert.equal(walls.length,5);
assert.deepEqual(stalls.map(s=>s.kind).sort(),[1,2]);
assert.equal(new Set(stalls.map(s=>s.title)).size,2);
const restore=(x,z)=>exits.reduce((at,fn)=>fn(...at),[x,z]);
const clear=(x,z)=>!walls.some(([l,t,r,b])=>x>l-.19&&x<r+.19&&z>t-.19&&z<b+.19);
for(const [l,t,r,b] of walls){
  for(let j=0;j<=20;j++)for(let i=0;i<=20;i++){
    const x=l+i*(r-l)/20,z=t+j*(b-t)/20;
    assert(roads.every(f=>f.lines.every(s=>lineDistance(x,z,s)>f.width/2+.3)));
    const at=restore(x,z);
    assert(clear(...at));assert(!obstructed(features,...at));
    assert(roads.some(f=>f.lines.some(s=>lineDistance(...at,s)<.1)));
    assert.deepEqual(restore(...at),at)
  }
}
const start=flowerStart.slice(2,4);
assert(clear(...start));assert(!obstructed(features,...start));assert.deepEqual(restore(...start),start);
console.log('PASS 5 footprints, 2205 restoration samples, 2 different sellers, mapped roads clear')
