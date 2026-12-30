import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {facades,matchFront,venues,orrery,lookout,tentSites,kiosks,fairExit,inPrintLane} from '../site/dist/districts/downtown.js';
import {decode,obstructed,segments,lineDistance} from '../site/dist/districts/geography.js';
const features=decode(JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/7-2.json',import.meta.url))));
const roads=features.filter(f=>f.kind==='r');
let shops=0;
for(const row of facades){
  const hits=features.filter(f=>f.kind==='b'&&f.id===row.id)
    .flatMap(f=>segments(f.p,true)).filter(s=>matchFront(row.id,s)===row);
  assert.equal(hits.length,1,row.names[0]);
  assert(hits[0].l/row.names.length>4,row.names[0]);
  shops+=row.names.length;
}
for(const {spawn:[a,b,yaw],door,title} of venues){
  let distance=Infinity;
  for(let d=0;d<=Math.abs(a-door[0]);d+=.2){
    const x=a-Math.sin(yaw)*d,z=b-Math.cos(yaw)*d;
    assert(!obstructed(features,x,z),title);
    assert.equal(inPrintLane(x,z),title==='을지 활판소');
    distance=Math.min(distance,Math.hypot(x-door[0],z-door[1]));
  }
  assert(distance<4.65,title);
}
assert(!inPrintLane(7637.2,2644.2));
assert(obstructed(features,...orrery));
assert(!obstructed(features,...lookout));
for(const [x,z] of [...tentSites,...kiosks,orrery]){
  const exit=fairExit(x,z);
  assert.notDeepEqual(exit,[x,z]);
  assert.deepEqual(fairExit(...exit),exit);
  assert(!obstructed(features,...exit));
  assert(!roads.some(f=>f.lines.some(s=>lineDistance(x,z,s)<f.width/2+2.85)),[x,z].join(','));
}
console.log('PASS',facades.length,'walls,',shops,'fronts, two approaches, light court and save recovery');
