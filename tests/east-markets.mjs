// Offline audit on the same world geometry used by the renderer.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eastRows} from '../site/dist/districts/east-data.js';
import {marketFront,eastDoors,destinations} from '../site/dist/districts/eastmarket.js';
import {marketLayer,shopExit} from '../site/dist/districts/marketplots.js';
import {decode,obstructed,unpack,segments,lineDistance,slice} from '../site/dist/districts/geography.js';
const read=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const featureMap=new Map(),values=new Set();
for(let x=9;x<=16;x++)for(let y=2;y<=6;y++){
  const key=x+'-'+y;
  if(!marketLayer(key).some(f=>f.booth.east))continue;
  for(const f of [...decode(read(key)),...marketLayer(key)])featureMap.set(f.kind+f.id,f)
}
const features=[...featureMap.values()],shops=features.filter(f=>f.booth?.east);
assert.equal(shops.length,eastRows.length);
const signs=new Set(),stalls=[],panels=[];
function sign(t,x,y,z,w,h,angle,bg,fg,lit,paint){
  signs.add(t);
  if(paint&&h===2.582)panels.push({t,x,y,z,w,h,angle,paint})
}
const k=new Proxy({stalls,awnings:[],rainSources:[],sign},{get:(p,key)=>p[key]||((...args)=>{
  assert(args.flat().every(v=>typeof v==='boolean'||Number.isFinite(v)),key+' rendered with invalid geometry')
})});
for(const f of shops){
  const local=slice(features,f.cx-11,f.cz-11,22);
  assert(obstructed(local,f.cx,f.cz));assert(!obstructed(local,...shopExit(f)),'save blocked at '+f.id);
  for(const [x,z] of f.p)assert(!obstructed(local.filter(g=>g!==f),x,z),'overlap at '+f.id);
  const before=panels.length;
  values.add(f.booth.zone);marketFront(k,f);
  if(f.booth.zone===2||f.booth.zone===0){
    const [a,b]=panels.slice(before);
    assert.equal(panels.length-before,2);
    assert(a.t===b.t&&a.t.includes(' · ')&&!a.t.includes('undefined'));
    assert(Math.abs(Math.abs(a.angle-b.angle)-Math.PI)<1e-6);
    assert(a.w<f.booth.depth&&a.y+a.h/2<f.h)
  }
}
assert.deepEqual(stalls.map(s=>s.title).sort(),destinations.map(s=>s.title).sort());
assert.equal(panels.length,186);assert(!signs.has('신당 골목장'));assert(!signs.has('자양 나루길'));
assert.equal(values.size,3);assert(signs.size>125);
let checks=0;
for(const [i,d] of destinations.entries()){
  const [x,z,yaw]=d.spawn,[a,b]=eastDoors[i],local=slice(features,x-23,z-23,46);
  const route=read('courses').courses.find(r=>r[0]===(d.zone===2?8:5)&&r[1]===(d.zone===2?9:8));
  const path=segments(unpack(route[3]));
  assert(Math.min(...path.map(s=>lineDistance(x,z,s)))<.1);
  assert(Math.min(...path.map(s=>lineDistance(a,b,s)))<3.05);
  assert(!obstructed(local,a,b));
  for(let j=0;j<200;j++){
    const u=x-j*.05*Math.sin(yaw),v=z-j*.05*Math.cos(yaw);
    assert(!obstructed(local,u,v));checks++;
    if(j===199)assert(Math.hypot(u-a,v-b)<3)
  }
}
assert(k.rainSources.length>0&&k.rainSources.every(row=>row.length===7&&row.every(Number.isFinite)));
console.log('PASS',shops.length,'shops',stalls.length,'doors',signs.size,'signs',checks,'arrival checks')
