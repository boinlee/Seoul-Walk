// Validate the west lake moon, Songpa stalls and the Blender asset against
// the same packed geometry that supplies collision and the local map.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {marketLayer,shopExit} from '../site/dist/districts/marketplots.js';
import {songpaRows} from '../site/dist/districts/songpa-data.js';
import {vendorPoint,songpaShop} from '../site/dist/districts/songpa.js';
import {decode,unpack,segments,lineDistance,contains,obstructed,slice} from '../site/dist/districts/geography.js';
import {landmarks} from '../site/dist/districts/views.js';
const asset=key=>readFileSync(new URL('../site/dist/assets/'+key,import.meta.url));
const read=key=>JSON.parse(asset('seoul/'+key+'.json'));
const all=new Map();
for(const id of ['16-7','16-8','17-7','17-8'])for(const f of [...decode(read(id)),...marketLayer(id)])all.set(f.kind+f.id,f);
const fs=[...all.values()],market=fs.filter(f=>f.booth?.songpa);
const path=segments(unpack(read('courses').courses.find(c=>c[0]===8&&c[1]===9)[3]));
assert.equal(market.length,songpaRows.length);
const stalls=[],k=new Proxy({stalls},{get:(p,key)=>p[key]||(()=>{})});
for(const f of market){
  const close=slice(fs,f.cx-12,f.cz-12,24);
  assert(obstructed(close,f.cx,f.cz));assert(!obstructed(close,...shopExit(f)));
  for(const [x,z] of f.p)assert(!obstructed(close.filter(g=>g!==f),x,z));
  const {stock}=songpaShop(k,f,f.booth.index%12);
  assert(stock?.name&&stock.item);
  const door=vendorPoint(f);
  if(door){
    const d=Math.min(...path.map(l=>lineDistance(...door,l)));
    assert(d<4.65,'out of reach '+stock.name+' '+d)
  }
}
assert.equal(stalls.length,3);
const west=all.get('a178000309');
const [x,z]=landmarks.find(s=>s.fountain).target;
for(let i=-26;i<=26;i++)for(let j=-4;j<=4;j++){
  assert(contains(west,x+i*Math.cos(2.554)+j*Math.sin(2.554),z-i*Math.sin(2.554)+j*Math.cos(2.554)))
}
for(const point of landmarks.filter(s=>s.spot[0]>17000))assert(!obstructed(fs,...point.spot));
const tower=fs.find(f=>f.lakeTower);
assert.equal(tower.h,555);assert(contains(tower,...landmarks.find(f=>f.name==='롯데월드타워').target));
const glb=asset('jamsil.glb');
assert.equal(glb.toString('ascii',0,4),'glTF');
const json=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
assert.deepEqual(json.meshes.map(m=>m.name).sort(),['Glass','Lantern','Silver']);
const height=Math.max(...json.meshes.map(m=>json.accessors[m.primitives[0].attributes.POSITION].max[1]));
assert(Math.abs(height-tower.h)<1);
console.log('PASS',market.length,'stalls,',stalls.length,'vendors, 477 fountain bounds, crown',height.toFixed(2),'m')
