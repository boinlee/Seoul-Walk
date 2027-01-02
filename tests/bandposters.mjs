import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,lineDistance,segments,unpack} from '../site/dist/districts/geography.js';
import {wausanShop} from '../site/dist/districts/wausanshops.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const walls=decode(read('2-3')).filter(f=>[10750100,10748300].includes(f.id));
assert.equal(walls.length,2);
const route=segments(unpack(read('courses').courses.find(([a,b])=>a===7&&b===1)[3]));
const clearance=(x,z)=>Math.min(...route.map(s=>lineDistance(x,z,s)));

function render(owns){
  const signs=[],panels=[],boxes=[];
  const k={
    sign(name,x,y,z,w,h,a,bg,fg,lit,draw){
      assert(owns(x-Math.sin(a)*.1,z-Math.cos(a)*.1));
      assert(lit);
      signs.push(name);
      if(draw)panels.push([x,z,name])
    },
    box(x,y,z,w,h,d,color,a){
      // Both ends of every counter and trim strip must stay out of the path.
      for(const i of [-1,1])for(const j of [-1,1]){
        const X=x+(Math.cos(a)*i*w+Math.sin(a)*j*d)/2;
        const Z=z+(-Math.sin(a)*i*w+Math.cos(a)*j*d)/2;
        assert(clearance(X,Z)>.37,[X,Z,clearance(X,Z)].join(' '))
      }
      boxes.push([x,z])
    },
    ball(){},glow(){}
  };
  for(const f of walls){
    const lines=segments(f.p,true);
    const sign=Math.sign(lines.reduce((a,s)=>a+s.x*s.dz-s.dx*s.z,0));
    for(const s of lines)wausanShop(k,f,s,Math.atan2(sign*s.dz,-sign*s.dx),owns,[])
  }
  return {signs,panels,boxes}
}
const all=render(()=>true);
assert.deepEqual(all.panels.sort(([a],[b])=>a-b).map(p=>p[2]),[
  ...[0,1,2,3].map(i=>'신촌로 공연 포스터 '+i),'별밤 매표소',
  ...[4,5,6,7].map(i=>'신촌로 공연 포스터 '+i)
]);
assert.equal(new Set(all.signs).size,19);
const blocks=[74,75].map(i=>render((x,z)=>Math.floor(x/48)===54&&Math.floor(z/48)===i));
assert.deepEqual(blocks.flatMap(b=>b.signs).sort(),all.signs.sort());
assert.equal(blocks.flatMap(b=>b.boxes).length,all.boxes.length);
console.log('Sinchon-ro: 8 illustrations, 1 ticket window and clear walking line');
