// The OSM water boundary and all market footprints are tested independently
// of the rendered meshes, at both entrances and former save locations.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {marketLayer,shopExit} from '../site/dist/districts/marketplots.js';
import {picnics,floatingStage,mapoRows} from '../site/dist/districts/mapo-data.js';
import {mapoDoor,mapoShop} from '../site/dist/districts/mapo.js';
import {parkPlots,parkExit,parkObstacle} from '../site/dist/districts/parkplots.js';
import {picnicWalk,terraces,stageView} from '../site/dist/districts/yeouido.js';
import {decode,slice,unpack,segments,lineDistance,obstructed,contains} from '../site/dist/districts/geography.js';
const read=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const cells=new Map();
for(let u=1;u<=3;u++)for(let v=3;v<=7;v++){
  const tile=u+'-'+v;
  for(const f of [...decode(read(tile)),...marketLayer(tile)])cells.set(f.kind+f.id,f)
}
const fs=[...cells.values()],shops=fs.filter(f=>f.booth?.mapo);
const course=segments(unpack(read('courses').courses.find(([a,b])=>a===7&&b===6)[3]));
const near=(x,z)=>slice(fs,x-9,z-9,18);
const distance=(x,z)=>Math.min(...course.map(s=>lineDistance(x,z,s)));
const stalls=[],signs=new Set();
const k=new Proxy({stalls,awnings:[],rainSources:[],sign:title=>signs.add(title)},{get:(p,key)=>p[key]||(()=>{})});
assert.equal(shops.length,mapoRows.length);
for(const f of shops){
  const around=near(f.cx,f.cz);
  assert(obstructed(around,f.cx,f.cz));assert(!obstructed(around,...shopExit(f)));
  for(const [x,z] of f.p)assert(!obstructed(around.filter(g=>g!==f),x,z));
  if(mapoDoor(f))assert(distance(...mapoDoor(f))<4);
  mapoShop(k,f)
}
assert.equal(parkPlots.length,picnics.length);
for(const {x,z,s,c,gap,food,i} of parkPlots){
  assert(near(x,z).some(f=>f.kind==='p'&&contains(f,x,z)));
  const local=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  const origin=food||i%2?local(0,-.91):local(-1.453,-.154);
  assert(parkObstacle(...origin));
  const out=parkExit(...origin);
  assert(!obstructed(near(...out),...out));
  assert.deepEqual(parkExit(...out),out);
  for(let l=1.78;l<=gap;l+=.14)assert(!obstructed(near(x,z),...local(0,l)))
}
for(let x=1968;x<3000;x+=48)for(let z=6240;z<6810;z+=48){
  const owns=(u,v)=>u>=x&&u<x+48&&v>=z&&v<z+48;
  picnicWalk(k,owns,x,z);terraces(k,owns,x,z)
}
assert.deepEqual(stalls.map(q=>q.kind).sort(),[12,13,14,15]);
for(const {x,z,title} of stalls){
  assert(distance(x,z)<4.1,title);assert(!obstructed(near(x,z),x,z),title)
}
for(const [x,z] of [[2317.82,4688.22],[2713.8,4856.75],[2536.996,5208.141],[2344.31,6411.04],[2513.19,6504.46]]){
  assert(!obstructed(near(x,z),x,z));assert(distance(x,z)<2.5,String([x,z,distance(x,z)]))
}
for(let i=0;i<100;i++){
  const x=2445.28+i*.092,z=6453.36-i*.167;
  assert(stageView(x,z));assert(!obstructed(near(x,z),x,z))
}
assert(obstructed(near(...floatingStage),...floatingStage));
assert(k.rainSources.length>0&&k.rainSources.every(row=>row.length===7&&row.every(Number.isFinite)));
console.log('PASS',shops.length,'shops,',picnics.length,'park sites,',stalls.length,'merchants,',signs.size,'signs, 6 trailheads, stage and shoreline')
