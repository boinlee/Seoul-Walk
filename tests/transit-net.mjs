import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {decode,unpack,segments,size,cell,lineDistance,obstructed} from '../site/dist/districts/geography.js';
import {indexTransit} from '../site/dist/districts/transit.js';

const read=name=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+name+'.json',import.meta.url)));
const overlay=read('transit'),index=indexTransit(overlay),tiles=new Map();
function features(x,z){
  const key=Math.floor(x/size)+'-'+Math.floor(z/size);
  if(!tiles.has(key))tiles.set(key,decode(read(key)));
  return tiles.get(key)
}
const stops=index(0,0,20480),bars=stops.filter(f=>f.parts);
assert.equal(bars.length,overlay.walks.length);
assert.equal(stops.length-bars.length,overlay.stops.length);
const count=[0,0,0];
let seams=0,offset=0;
for(const f of stops){
  if(f.parts){
    const crossed=new Set();
    for(const [x,z] of f.path){
      const u=Math.floor(x/cell)*cell,v=Math.floor(z/cell)*cell;
      assert(index(u,v,cell).includes(f));crossed.add(u+','+v)
    }
    if(crossed.size>1)seams++;
    continue
  }
  const {x,z,type,pin,name,angle}=f;
  assert(name.length>0);
  count[type]++;
  offset=Math.max(offset,Math.hypot(x-pin[0],z-pin[1]));
  assert(index(x,z,0).includes(f));assert(index(...pin,0).includes(f));
  const c=Math.cos(angle),s=Math.sin(angle);
  const offsets=type===1?[-2.28,0,2.28]:[0];
  for(const a of offsets)for(const b of type===1?[-.75,0,.75]:[0]){
    const u=x+a*c+b*s,v=z-a*s+b*c;
    assert(!obstructed(features(u,v),u,v),name+' blocked '+u+','+v)
  }
}
assert(offset<=6.5);assert(seams>0);
let pairs=0;
for(const [from,to,,flat] of read('courses').courses){
  const seen=new Set();
  for(const s of segments(unpack(flat))){
    const near=index(Math.min(s.x,s.x+s.dx)-8,Math.min(s.z,s.z+s.dz)-8,Math.max(Math.abs(s.dx),Math.abs(s.dz))+16);
    for(const f of near){
      if(f.parts)continue;
      const d=lineDistance(f.x,f.z,s);
      assert(d>(f.type===1?2.4:1.4),[from,to,f.name,d]);
      if(d<5.7)seen.add(f)
    }
  }
  pairs+=seen.size
}
console.log('PASS ·',count,'poles / shelters / entrances,',bars.length,'crossings,',seams,'across cell boundaries,',pairs,'stops within reach of course lines, max offset',offset.toFixed(2))
