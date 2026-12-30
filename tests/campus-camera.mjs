import assert from 'node:assert/strict';
import {face,cafeSet,lensBlocked} from '../site/dist/districts/streets.js';
import {reedPrint} from '../site/dist/districts/reedprints.js';
import {wangsimniFront} from '../site/dist/districts/wangsimni.js';
import {decode,segments} from '../site/dist/districts/geography.js';
import {readFileSync} from 'node:fs';

const kit={awnings:[],walls:[],cyl(){},rod(){},sign(){},box(){},glow(){},wall(...a){this.walls.push(a)}};
const patio=face(kit,12702,3746,1.32);
cafeSet(patio,0,0);
assert.equal(kit.walls.length,1);
assert.equal(kit.walls[0][4],1); // the fixture must not become a tall wall
assert(lensBlocked(kit.awnings,12703.58,3746,false));
assert(!lensBlocked(kit.awnings,12703.58,3746,true));
assert(lensBlocked(kit.awnings,12702,3746,true));
assert(!lensBlocked(kit.awnings,12702,3747.7,false));
const rows=decode(JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/12-3.json',import.meta.url))));
function edge(id,x,z){
  const f=rows.find(q=>q.kind==='b'&&q.id===id);
  const s=segments(f.p,true).find(q=>q.x===x&&q.z===z);
  return [f,s,Math.atan2(-s.dz,s.dx)]
}
const [film,s,angle]=edge(529600,12748.5,3921.9);
assert(wangsimniFront(kit,film,s,angle,()=>true,[]));
// Sweep at the measured reverse-walk position, 101 m from the bridge.
const sample=t=>lensBlocked(kit.awnings,12749.880969+t*Math.sin(-1.51),3919.449739+t*Math.cos(-1.51),true);
assert(!sample(.45));assert(sample(.86));
const [,wall,turn]=edge(529400,12711,3870.6);
assert.equal(Math.min(13,Math.floor(wall.l/5.13)),13);
for(let j=10;j<13;j++){
  const u=(j+.5)/13,x=wall.x+wall.dx*u,z=wall.z+wall.dz*u;
  reedPrint(kit,x,z,turn,7.18,12-j);
  const covers=(d,near)=>lensBlocked(kit.awnings,x+Math.sin(turn)*d,z+Math.cos(turn)*d,near);
  assert(covers(.22,true));assert(!covers(.4,true));assert(covers(.4,false))
}
assert.equal(kit.walls.length,1);
console.log('PASS café furniture, film strip and 3 campus prints, lens-only clearance');
