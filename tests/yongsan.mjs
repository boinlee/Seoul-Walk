// Check the generated market independently of Three.js, the camera and GPS.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {marketLayer,shopExit} from '../site/dist/districts/marketplots.js';
import {localTrade,tradeWindow} from '../site/dist/districts/yongsan.js';
import {decode,slice,unpack,obstructed} from '../site/dist/districts/geography.js';
import {marketRows,tradePins} from '../site/dist/districts/yongsan-data.js';
import {indexTransit} from '../site/dist/districts/transit.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const districts=new Set(),kinds=new Set(),units=new Map(),features=new Map();
for(let x=4;x<=7;x++)for(let z=4;z<=6;z++){
  const id=x+'-'+z;
  for(const f of decode(read(id)))features.set(f.kind+f.id,f);
  for(const f of marketLayer(id))units.set(f.id,f)
}
assert.equal(units.size,marketRows.length);
assert(tradePins.length>0);
const placed=[...units.values()],all=[...features.values(),...placed];
let parts=0;
const panel=new Proxy({},{get:()=> (...args)=>{
  assert(args.flat().every(v=>typeof v==='boolean'||Number.isFinite(v)));parts++
}});
for(const f of placed){
  const {x,z,index}=f.booth;
  const local=slice(all,x-9,z-9,18);
  assert(obstructed(local,f.cx,f.cz));
  assert(!obstructed(local,...shopExit(f)),'restore '+index);
  for(const [u,v] of f.p)assert(!obstructed(local.filter(g=>g!==f),u,v),'corner '+index);
  const stock=localTrade(x,z,(index*7+Math.floor(index/13))%12);
  assert(stock?.name&&stock.caption&&stock.blade,'window '+index);
  districts.add(stock.place);kinds.add(stock.item);
  for(const s of [-1,1])for(const width of [1.11,2.66]){
    const prev=parts;
    tradeWindow(panel,s*(.829+width/2),width,stock,s);
    assert(parts>prev)
  }
}
assert.equal(districts.size,7);assert(kinds.size>=20);
let samples=0;
for(const [a,b,,flat] of read('courses').courses){
  const route=unpack(flat);
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[u,v]=route[i];
    if(Math.max(x,u)<4380||Math.min(x,u)>7800||Math.max(z,v)<4500||Math.min(z,v)>6660)continue;
    const dx=u-x,dz=v-z,n=Math.ceil(Math.hypot(dx,dz)/.16);
    const near=slice(placed,Math.min(x,u)-1,Math.min(z,v)-1,Math.max(Math.abs(dx),Math.abs(dz))+2);
    for(let j=0;j<=n;j++){
      assert(!obstructed(near,x+dx*j/n,z+dz*j/n),'market blocked '+[a,b,i,j]);samples++
    }
  }
}
const station=indexTransit(read('transit'))(6297,5361,10).filter(s=>s.station==='남영역');
assert.equal(station.length,1);assert.equal(station[0].name,'1');
console.log('PASS',placed.length,'shops,',districts.size,'zones,',kinds.size,'displays,',samples,'route samples, 1 station exit')
