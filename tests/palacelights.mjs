import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect} from '../site/dist/courseplan.js';
import {decode,lineDistance,obstructed,segments} from '../site/dist/districts/geography.js';
import {historicWalk} from '../site/dist/districts/saemunan.js';
import {palaceLights,palaceSpan} from '../site/dist/districts/palacelights.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const east=connect(courses,7,9),west=connect(courses,9,7);
const short=historicWalk(courses,'saemunan');
for(const [q,dir] of [[east,1],[west,-1],[short,1],[historicWalk(courses,'saemunanback'),-1]]){
  const spans=q.points.map((_,step)=>palaceSpan(q,step)).filter(Boolean);
  assert.equal(spans.length,7);
  assert(spans.every(s=>s===spans[0]&&s.dir===dir));
  assert.equal(palaceSpan({...q,local:true},spans[0].start+1),undefined)
}
const path=segments(short.points),terrain=decode(read('6-2'));
const posts=[],studs=[];
let count=0;
const kit={
  rod(){},glow(){},ball(){},pool(){},sign(){},
  cyl(x,y,z,r,h){
    if(r===.365){assert(y-h/2>5);count++}
  },
  box(x,y,z,w,h){if(y<.1){assert(y+h/2<=.031);studs.push([x,z])}},
  wall(x,z){posts.push([x,z])}
};
for(let i=127;i<=131;i++)for(let j=45;j<=49;j++){
  const owns=(x,z)=>Math.floor(x/48)===i&&Math.floor(z/48)===j;
  palaceLights(kit,owns,[])
}
assert.equal(count,7*15);
assert.equal(studs.length,2*2*19);
assert.equal(new Set(posts.map(p=>p.join(','))).size,14);
assert.equal(posts.length,14);
for(const [x,z] of posts){
  assert(!obstructed(terrain,x,z),'post on a building '+[x,z]);
  assert(path.every(s=>lineDistance(x,z,s)>3),'post in the walking lane');
  assert(terrain.filter(f=>f.kind==='r').every(f=>f.lines.every(s=>lineDistance(x,z,s)>f.width/2+.3)),'post on mapped road '+[x,z])
}
console.log('Saemunan: both directions, 14 off-road masts, 105 lanterns, 38 recessed markers')
