import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,connect,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {segments,slice,lineDistance,obstructed,decode} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {pencilView,pencilStops,pencilSight} from '../site/dist/districts/pencils.js';
const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=load('courses'),{courses}=data;
const trip=(id,from=5)=>restoreRoute(courses,{id,from});
const road=connect(courses,5,8),walk=trip('campuswalk'),back=trip('campuswalkback');
assert.equal(trip('campuswalk',8),null);assert.equal(restoreRoute([],{from:5,id:walk.id}),null);
assert.deepEqual(walk.points,back.points.slice().reverse());
assert.deepEqual(walk.grove.labels,back.grove.labels.slice().reverse());
assert(Math.abs(walk.length-552.401)<.001);
const exact=road.points.findIndex(p=>p[0]===walk.points[0][0]&&p[1]===walk.points[0][1]);
assert.deepEqual(walk.points,road.points.slice(exact,exact+42));
const legs=[trip('bangsan'),trip('ribbonwalk'),trip('platform'),walk,trip('airmail',8),trip('yeonmu',8),trip('ilgam',8),trip('hanwalk',9)];
for(const [i,r] of legs.entries()){
  const prev=i?legs[i-1].points.at(-1):data.points[5].slice(0,2);
  assert.deepEqual(i?prev:prev.map(v=>Math.round(v*10)/10),r.points[0]);
  assert(onward(data,...prev).some(w=>w.id===r.id),r.id+' forward');
  assert(onward(data,...r.points.at(-1)).some(w=>w.id===r.id+'back'),r.id+' return')
}
for(const w of [walk,back,road,connect(courses,7,9)])assert.equal(wayStops(w).filter(s=>s.pin.title===pencilView.name).length,1);
assert(pencilSight(...pencilView.spot));assert(!pencilSight(...walk.points[0]));
const scenery=[...decode(load('12-3')),...marketLayer('12-3')],streets=segments(walk.points);
const obstacles=[[12620.32,3554.23,.705,1.385]];
for(const [x,z,a,w] of pencilStops)for(const d of [1,-1]){
  const u=x+Math.cos(a)*w*d,v=z-Math.sin(a)*w*d;
  obstacles.push([u,v,.49,.49])
}
for(const [x,z,w,h] of obstacles){
  const area=slice(scenery,x-4,z-4,8);
  for(const u of [x-w,x,x+w])for(const v of [z-h,z,z+h]){
    assert(!obstructed(area,u,v));
    assert(!area.some(f=>f.kind==='r'&&f.lines.some(r=>lineDistance(u,v,r)<f.width/2)),[u,v].join())
  }
}
let samples=0;
for(const s of streets){
  const area=slice(scenery,Math.min(s.x,s.x+s.dx)-1,Math.min(s.z,s.z+s.dz)-1,s.l+2),n=Math.ceil(s.l/.1);
  for(let j=0;j<=n;j++){
    const x=s.x+s.dx*j/n,z=s.z+s.dz*j/n;
    assert(!obstructed(area,x,z));
    assert(!obstacles.some(([u,v,w,h])=>Math.abs(x-u)<w+.85&&Math.abs(z-v)<h+.85));
    samples++
  }
}
console.log('PASS',samples,'path samples, cart, eight columns, photo pin and eight linked walks both ways')
