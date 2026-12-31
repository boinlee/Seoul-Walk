import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {booth,posters,recordHit,recordStart,recordStamp,sleeves,pressSleeve} from '../site/dist/districts/moonrecord.js';
import {exitDisplay} from '../site/dist/districts/transfer.js';
import {decode,obstructed,segments} from '../site/dist/districts/geography.js';
import {restoreRoute,connect} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';

const read=key=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+key+'.json',import.meta.url)));
const {courses}=read('courses'),tile=decode(read('3-3'));
for(const [id,x,z] of [[4938700,...booth.wall],...posters]){
  const building=tile.find(f=>f.kind==='b'&&f.id===id);
  const edge=segments(building.p,true).find(s=>s.x===x&&s.z===z);
  assert(edge&&edge.l>4.12&&building.h>5.2,'wall '+id);
  if(id===4938700&&x===booth.wall[0])assert.deepEqual([x,z,x+edge.dx,z+edge.dz],booth.wall)
}
assert.deepEqual(recordStart.slice(2,4),booth.spot);
for(const u of [-3.7,0,3.7])for(const v of [.1,.84,1.61]){
  const point=booth.at(u,v);
  assert(recordHit(...point));assert(obstructed(tile,...point,true));
  const out=exitDisplay(...point);
  assert(!obstructed(tile,...out));assert.deepEqual(exitDisplay(...out),out)
}
for(let i=-29;i<=29;i++){
  const a=i/100,x=10.67*Math.sin(a),v=10.67*Math.cos(a);
  for(let n=0;n<=60;n++)assert(!obstructed(tile,...booth.at(x*n/60,1.85+(v-1.85)*n/60),true))
}
// The street camera shifts only at the mark. Sweep the path between the
// original and rainy-day camera positions, including the reverse bearing.
const {spot:[x,z],angle,pitch,umbrellaTurn}=booth;
const full=umbrellaTurn(x,z,angle,pitch);
assert(full>.4&&full<.5);
for(const wrap of [-2*Math.PI,0,2*Math.PI]){
  assert.equal(umbrellaTurn(x,z,angle+wrap,pitch),full);
  assert.equal(umbrellaTurn(x,z,angle+wrap+Math.PI/2,pitch),0)
}
assert.equal(umbrellaTurn(x+3,z,angle,pitch),0);
assert.equal(umbrellaTurn(x,z,angle,.056),0);
assert(umbrellaTurn(x+1,z,angle,pitch)>0&&umbrellaTurn(x+1,z,angle,pitch)<full);
for(let i=0;i<=24;i++){
  const a=angle+full*i/24;
  for(let j=0;j<=60;j++){
    const r=5.65*j/60;
    assert(!obstructed(tile,x+Math.sin(a)*r,z+Math.cos(a)*r,true),'rainy orbit '+i+' at '+r)
  }
}
const runs=['sinchon','sinchonback','easttoy','easttoyback'].map(id=>restoreRoute(courses,{from:7,id})).concat(connect(courses,7,9),connect(courses,9,7));
for(const path of runs){
  const stops=wayStops(path).filter(s=>s.pin.title===booth.name);
  assert.equal(stops.length,1,path.id);assert(stops[0].gap<.001);
  assert.deepEqual(stops[0].pin.aim,booth.target)
}
const d={collection:['기존 산책'],landmarkPhotos:['서울숲']};
for(const i of [null,-1,'1',3,NaN])assert(!pressSleeve(d,i,()=>true));
for(const i of [2,0,2,1,1]){
  const before=structuredClone(d);
  assert(!pressSleeve(d,i,()=>false));assert.deepEqual(d,before);
  assert(pressSleeve(d,i,()=>true));assert.equal(d.collection.includes(recordStamp),d.collection.length===5)
}
assert.deepEqual(d.landmarkPhotos,['서울숲',booth.name]);
assert.equal(d.collection.filter(s=>s===recordStamp).length,1);
assert.deepEqual(new Set(d.collection),new Set(['기존 산책',recordStamp,...sleeves.map(([title])=>booth.name+' · '+title)]));
console.log('PASS Sinchon record shop, 7 OSM edges, 3599 photo and 1525 rainy orbit samples, 6 approaches, safe save restoration, unique sleeve rewards')
