import assert from 'node:assert/strict';
import * as T from '../site/dist/vendor/three.core.min.js';
import {dimensions,layout,addSignSheets} from '../site/dist/districts/signatlas.js';
import {craftShop,craftWindow} from '../site/dist/districts/northshops.js';

for(const side of [320,512]){
  assert.deepEqual(layout([],side),[]);
  assert.throws(()=>layout([{w:side+1,h:500}],side),RangeError);
  assert.throws(()=>layout([],side,side),RangeError);
  const panels=Array.from({length:413},(_,i)=>{
    const [w,h]=dimensions(...[[.52,3.7],[1,.81],[6,.74],[1.14,1.17],[2,2],[.36,1.22]][i%6],side);
    return {w,h,i}
  });
  const sheets=layout(panels,side);
  assert(sheets.length>1);
  const seen=new Set();
  for(const {width,height,parts} of sheets){
    assert(Math.max(width,height)<=2048);
    const used=[];
    for(const b of parts){
      assert(!seen.has(b));seen.add(b);
      const x=b.left-4,y=b.top-4,r=b.left+Math.max(b.w,b.h)+4,t=b.top+Math.min(b.w,b.h)+4;
      assert(x>=0&&y>=0&&r<=width&&t<=height);
      assert(used.every(q=>r<=q.x||q.r<=x||t<=q.y||q.t<=y));
      used.push({x,y,r,t})
    }
  }
  assert.equal(seen.size,panels.length)
}
// Test face reuse and the quarter turn of vertical signs without a WebGL device.
let paints=0,rotations=0;
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{
  get:(_,k)=>()=>{if(k==='rotate')rotations++}
})})};
const group=new T.Group(),entries=new Map();
const face=[9,1.5,3,2,.8,0];
entries.set('shop',{w:320,h:128,paint:()=>paints++,faces:[face,face]});
entries.set('blade',{w:96,h:320,paint:()=>paints++,faces:[[2,3,4,.6,2,Math.PI/2]]});
addSignSheets(T,group,entries,320);
assert.equal(entries.size,0);assert.equal(group.children.length,1);
assert.equal(paints,2);assert.equal(rotations,1);
const {geometry:g}=group.children[0],{position:p,uv}=g.attributes;
assert.equal(g.index.count,18);assert.equal(p.count,12);
assert.equal(p.getX(0),8);assert.equal(p.getX(8),2);
assert(Math.abs(p.getZ(8)-4.3)<.0001);
assert.equal(uv.getX(8),uv.getX(9));assert(uv.getY(8)>uv.getY(9));assert(uv.getX(10)>uv.getX(9));
assert([...uv.array].every(n=>n>0&&n<1));
const shapes=new Proxy({}, {get:()=> (...args)=>{
  assert(args.flat().every(v=>typeof v==='boolean'||Number.isFinite(v)))
}});
for(const z of [800,1160,1430,1720]){
  const titles=new Set();
  for(let n=0;n<12;n++){
    const {name,kind,caption}=craftShop(7580,z,n);
    assert(name&&caption);titles.add(name);
    for(const width of [1.1,2.68])for(const side of [-1,1])craftWindow(shapes,0,width,kind,side,n)
  }
  assert.equal(titles.size,12)
}
const used=new Set();
for(let i=0;i<14;i++)craftShop(7911,1700,5,0,used);
assert.equal(used.size,14);
assert.notEqual(craftShop(7911,1700,5,0).kind,craftShop(7911,1700,5,Math.PI).kind);
console.log('PASS · atlas bounds, margins, vertical lettering, reuse and shop displays')
