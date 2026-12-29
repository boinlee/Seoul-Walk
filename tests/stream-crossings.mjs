import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,contains,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {streamWays} from '../site/dist/districts/stream-data.js';
import {railSpan,stonePositions,spans} from '../site/dist/districts/stream-geometry.js';

const seen=new Set();
let checks=0,steps=0,lateral=0,lights=0;
for(const tile of ['6-2','7-2','8-2','9-2']){
  const url=new URL('../site/dist/assets/seoul/'+tile+'.json',import.meta.url);
  const data=decode(JSON.parse(readFileSync(url)));
  const water=data.filter(f=>f.kind==='a'),ways=data.filter(f=>f.stream);
  const wet=(x,z)=>water.some(a=>contains(a,x,z));
  const roads=data.filter(f=>f.kind==='r'&&(f.bridge||f.stones));
  for(const w of water)for(const q of spans(w,roads,6912,2700)){
    assert(wet(q.x,q.z));
    assert(roads.every(f=>f.lines.every(s=>lineDistance(q.x,q.z,s)>=4.7+f.width/2)));lights++
  }
  for(const f of ways){
    seen.add(f.stream.id);
    assert(!wet(...f.p[0])&&!wet(...f.p.at(-1)));
    if(f.stones){
      for(const {x,z,l} of stonePositions(f)){
        assert(l<=.83&&l>.4);assert(!obstructed(data,x,z));steps++
      }
    }else{
      assert.equal(f.lines.length,1);
      const s=f.lines[0],[a,b]=railSpan(s,data);
      assert(a>.5&&b<s.l-.5&&b-a>3);
      assert(!wet(s.x+s.dx*a/s.l,s.z+s.dz*a/s.l));
      assert(!wet(s.x+s.dx*b/s.l,s.z+s.dz*b/s.l))
    }
    let edge=0;
    for(const s of f.lines)for(let j=0;j<=Math.ceil(s.l*20);j++){
      const u=j/Math.ceil(s.l*20),x=s.x+s.dx*u,z=s.z+s.dz*u;
      assert(!obstructed(data,x,z),f.name+' '+f.stream.id);
      checks++;
      if(!wet(x,z))continue;
      const r=f.width/2+.22;
      for(const sign of [-1,1]){
        const a=x+sign*r*s.dz/s.l,b=z-sign*r*s.dx/s.l;
        if(!wet(a,b)||f.lines.some(line=>lineDistance(a,b,line)<=f.width/2))continue;
        assert(obstructed(data,a,b),'walkable water beside '+f.stream.id);
        edge++;lateral++
      }
    }
    assert(edge>60)
  }
}
assert.equal(seen.size,streamWays.length);assert.equal(streamWays.filter(row=>row[4]==='steps').length,9);
assert(lights>80);
console.log('PASS ·',seen.size,'ways,',checks,'centre samples,',steps,'stones,',lateral,'blocked water samples,',lights,'festival positions')
