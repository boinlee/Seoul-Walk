import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,segments,obstructed} from '../site/dist/districts/geography.js';
import {walls,pondFront,pondStand,workshopStart,workshop} from '../site/dist/districts/pondlane.js';
import {pondGifts} from '../site/dist/districts/pondgifts.js';
import {inks,fishPrint} from '../site/dist/districts/fishprint.js';
import {exhibits} from '../site/dist/districts/transfer.js';
import {localPath} from '../site/dist/nearby.js';

const features=decode(JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/14-5.json',import.meta.url))));
const buildings=features.filter(f=>walls.some(([id])=>f.id===id));
const panels=[],signs=[],owned=[],kit={
  awnings:[],box(){},cyl(){},ball(){},glow(){},rod(){},pool(){},
  sign(text){(text.startsWith('연못 유리창')?panels:signs).push(text)}
};
let length=0,count=0;
for(const f of buildings){
  const lines=segments(f.p,true),sign=Math.sign(lines.reduce((a,s)=>a+s.x*s.dz-s.dx*s.z,0));
  for(const s of lines){
    const a=Math.atan2(sign*s.dz,-sign*s.dx);
    const wall=walls.find(([id,x,z])=>f.id===id&&s.x===x&&s.z===z);
    // Split the footprint at the actual streaming boundary and check that
    // no half of a wall is repeated or missing when the two blocks meet.
    const n=owned.length;
    for(const left of [true,false]){
      assert.equal(pondFront(kit,f,s,a,x=>(x<15168)===left,owned),!!wall)
    }
    if(!wall)continue;
    assert.equal(owned.length-n,wall[3].length);
    assert(s.l/wall[3].length>=8);
    length+=s.l;count++
  }
}
assert.equal(count,4);assert.equal(owned.length,20);assert.equal(kit.awnings.length,20);
assert.equal(new Set(signs).size,9);assert.equal(new Set(panels).size,11);
const [, ,x,z,yaw]=workshopStart;
const [cx,cz]=[15140.43168,5604.32584];
assert.equal(pondStand(cx,cz)[2],workshop);
assert(Math.hypot(x-cx,z-cz)<4.65);assert(Math.cos(yaw-Math.atan2(x-cx,z-cz))>.86);
const blocked=(a,b)=>obstructed(features,a,b);
assert(!blocked(x,z));
const pond=exhibits.find(e=>e.key==='skypond');
const path=localPath(blocked,[x,z],{title:pond.name,x:pond.spot[0],z:pond.spot[1],range:1.05,aim:pond.target});
assert(path&&path.length>10&&path.length<17);
const gifts=Object.values(pondGifts).flatMap(([, , ,...choices])=>choices.map(q=>q[0]));
assert.equal(new Set(gifts).size,16);
for(const ink of [null,-1,3,1.5,'1'])assert.equal(fishPrint({pondFish:{ink,name:'금붕어'}}),undefined);
for(const [ink] of inks.entries())assert.equal(fishPrint({pondFish:{ink,name:'금붕어'}}).ink,ink);
console.log('PASS',length.toFixed(1),'m, four mapped building edges, 11 displays, 9 shops, 16 gifts, pond path',path.length.toFixed(1),'m')
