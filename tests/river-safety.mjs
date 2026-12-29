import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,obstructed,contains,size,lineDistance} from '../site/dist/districts/geography.js';
import {crossings,cruises,cruisePose} from '../site/dist/districts/crossings.js';
const cache=new Map();
function features(x,z){
  const key=Math.floor(x/size)+'-'+Math.floor(z/size);
  if(!cache.has(key))cache.set(key,decode(JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+key+'.json',import.meta.url)))));
  return cache.get(key)
}
let samples=0;
for(const c of crossings){
  const [x,z]=c.anchor,roads=features(x,z),lane=roads.find(f=>f.crossing===c);
  assert(lane,c.name+' footway missing');
  assert(Math.min(...lane.lines.map(s=>lineDistance(...c.spot,s)))<.25);
  assert(!obstructed(features(...c.spot),...c.spot));
  const s=lane.lines.reduce((a,b)=>a.l>b.l?a:b);
  for(const t of [.1,.23,.5,.8]){
    const a=s.x+t*s.dx,b=s.z+t*s.dz;
    for(const side of [-1,1]){
      const dx=-side*s.dz/s.l,dz=side*s.dx/s.l;
      for(const [offset,blocked] of [[0,false],[.62,false],[lane.width/2,true]]){
        const x=a+offset*dx,z=b+offset*dz;
        assert.equal(obstructed(features(x,z),x,z),blocked,c.name+' '+x+','+z);samples++
      }
    }
  }
}
// A dry patch below a deck cannot be reached through the protective railing.
// A separate transverse approach beneath its southern end must remain open.
assert(obstructed(features(2356.62,5569.51),2356.62,5569.51));
assert(!obstructed(features(1939.09,6362.37),1939.09,6362.37));
let wet=0;
for(const track of cruises)for(let n=0;n<180;n++){
  const {x,z,yaw}=cruisePose(track,n*Math.PI*2/(180*.033));
  for(const i of [-12,0,13.5])for(const j of [-3.6,3.6]){
    const a=x+i*Math.cos(yaw)+j*Math.sin(yaw),b=z-i*Math.sin(yaw)+j*Math.cos(yaw);
    const rows=features(a,b);
    assert(rows.some(f=>f.kind==='a'&&contains(f,a,b)),[a,b]+' outside river');
    assert(!rows.some(f=>f.bridge&&f.lines.some(s=>lineDistance(a,b,s)<f.width/2+2)));
    wet++
  }
}
console.log('PASS ·',samples,'lane and rail samples,',wet,'riverboat clearance samples')
