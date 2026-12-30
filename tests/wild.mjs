import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
import {decode,segments,obstructed,slice,unpack,size,cell} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {wildWalk,wildlife,forestLots,wildStops,animalStarts,guidedWild,behavior} from '../site/dist/districts/wildpath.js';
import {installationAt,exitDisplay,keepClear} from '../site/dist/districts/transfer.js';
import {wayStops} from '../site/dist/waystops.js';
const asset=id=>readFileSync(new URL('../site/dist/assets/'+id,import.meta.url));
const read=id=>JSON.parse(asset('seoul/'+id+'.json'));
const data=read('courses'),{courses}=data;
const original=connect(courses,5,3);
const path=id=>restoreRoute(courses,{from:id.startsWith('pildong')?5:3,id});
const [city,north,south,walk]=['pildong','wildnorth','wildsouth','wildwalk'].map(path);
assert.equal(wildWalk([],'wildwalk',3,unpack),null);
assert.deepEqual([...city.points,...walk.points.slice(1)],original.points);
assert.deepEqual([...north.points,...south.points.slice(1)],walk.points);
for(const [i,trip] of [city,north,south,walk].entries()){
  const reverse=path(trip.id+'back');
  assert.deepEqual(trip.points,[...reverse.points].reverse());
  assert.equal(restoreRoute(courses,{from:4,id:trip.id}),null);
  const expected=[[],wildStops.slice(0,3),wildStops.slice(3),wildStops][i];
  for(const r of [trip,reverse]){
    assert.equal(guidedWild(r.id),i>0);
    assert(onward(data,...r.points[0]).some(q=>q.id===r.id),r.id);
    const names=wayStops(r).map(s=>s.pin.title).filter(s=>wildStops.includes(s));
    assert.deepEqual(names,r===trip?expected:[...expected].reverse())
  }
}
const tiles=new Map(),cells=new Map();
function clear([x,z]){
  const id=Math.floor(x/size)+'-'+Math.floor(z/size);
  if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
  const a=Math.floor(x/cell)*cell,b=Math.floor(z/cell)*cell,key=a+'/'+b;
  if(!cells.has(key))cells.set(key,slice(tiles.get(id),a,b,cell));
  assert(!obstructed(cells.get(key),x,z),'blocked at '+x+','+z)
}
let samples=0;
for(const s of segments(original.points)){
  const n=Math.ceil(s.l/.12);
  for(let i=0;i<=n;i++){
    clear([s.x+i*s.dx/n,s.z+i*s.dz/n]);samples++
  }
}
for(const e of forestLots){
  clear(e.spot);assert(keepClear(...e.target));clear(exitDisplay(...e.target));
  if(!e.scenery)assert(keepClear(...e.spot));
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    const p=e.at(e.span*.99*Math.cos(a),e.depth*.99*Math.sin(a));
    assert.equal(installationAt(...p),e);clear(exitDisplay(...p));
    if(e.key!=='duck')assert.equal(installationAt(...e.at(.99*e.span,.99*e.depth)),e)
  }
  if(e.door)clear(e.door)
}
for(const start of animalStarts)clear(start.slice(2));
const glb=asset('woodland.glb');
assert.equal(glb.readUInt32LE(8),glb.length);
const {nodes}=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
for(const e of wildlife){
  for(const part of [e.key,e.key+'_head'])assert(nodes.some(n=>n.name===part),part);
  let yaw;
  for(let i=0;i<800;i++){
    const q=behavior(e,i/60,{start:3});
    if(i)assert(Math.abs(yaw-q.yaw)<.15,e.key+' jumps');
    yaw=q.yaw
  }
}
console.log('PASS',original.length.toFixed(2),'m,',samples,'samples,',forestLots.length,'clearings, 8 courses and 4 Blender rigs')
