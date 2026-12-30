// Cover every product type at the two extremes of generated shop width.
import {eastShop,eastWindow} from '../site/dist/districts/eastshops.js';
import assert from 'node:assert/strict';
const points=[[7721,2183],[7567,2310],[7118,2402],[7601,2611],[8202,2666],[9336,2569],[10813,2719],[11490,2840],[11999,3214],
  [12603,3541],[12573,4784],[13610,4988],[14958,5527],[16217,5984],[17750,8670]];
const seen=new Set(),items=new Set();
let objects=0;
const p=new Proxy({}, {get:()=> (...args)=>{
  assert(args.flat().every(v=>v===true||v===false||Number.isFinite(v)));objects++
}});
for(const [x,z] of points){
  for(let n=0;n<12;n++){
    const store=eastShop(x,z,n);
    assert(store.name&&store.blade&&store.caption);
    assert.deepEqual(store,eastShop(x,z,n));
    seen.add(store.place);items.add(store.item);
    for(const w of [1.10,2.68])for(const side of [-1,1]){
      const prev=objects;eastWindow(p,side*(.829+w/2),w,store,side);
      assert(objects>prev)
    }
  }
}
assert.equal(seen.size,points.length);assert.equal(items.size,15);
for(const [x,z] of [[110,48],[6700,1562],[3298,3820],[7421,801]])assert(!eastShop(x,z,0));
console.log('PASS ·',seen.size,'areas,',items.size,'types,',points.length*12*4,'display windows')
