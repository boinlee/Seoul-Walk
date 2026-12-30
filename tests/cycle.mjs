import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {southDocks as docks,rideWay,segments,rackHit,clearCyclePath,underpass} from '../site/dist/districts/cyclepath.js';
import {decode,slice,obstructed} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {restoreRoute} from '../site/dist/courseplan.js';
const load=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const tiles=['1-6','2-6'].flatMap(k=>[...decode(load(k)),...marketLayer(k)]);
for(const {x,z} of [...underpass.piers,...docks]){
  assert(obstructed(tiles,x,z));assert(!obstructed(tiles,...clearCyclePath(x,z)))
}
let checked=0;
for(const d of docks){
  assert(rackHit(d.x,d.z));assert(!rackHit(...d.door));
  for(const e of docks){
    const r=rideWay(d.id,e.id);
    if(e===d){assert.equal(r,null);continue}
    assert.deepEqual(restoreRoute([],{from:6,id:r.id}),r);
    assert.deepEqual(rideWay(e.id,d.id).points,r.points.slice().reverse());
    assert(r.length>580&&r.length<1330);
    for(let i=1;i<r.points.length;i++){
      const [a,b]=r.points[i-1],[u,v]=r.points[i],n=Math.ceil(Math.hypot(u-a,v-b)/.12);
      const around=slice(tiles,Math.min(a,u)-4,Math.min(b,v)-4,Math.max(Math.abs(a-u),Math.abs(b-v))+8);
      for(let j=0;j<=n;j++){
        const x=a+(u-a)*j/n,z=b+(v-b)*j/n;
        assert(!obstructed(around,x,z),'blocked '+x+' '+z);checked++
      }
    }
    console.log(d.name,e.name,r.length)
  }
}
for(const id of ['cycle/2/2','cycle/9/1','cycle/1','cycle/1/2/3'])assert.equal(restoreRoute([],{from:6,id}),null);
console.log({checked,lane:segments.reduce((n,s)=>s.approach?n:n+s.l,0)});
