import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {restoreRoute,onward,connect} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {creekScenes} from '../site/dist/districts/creekpath.js';
import {creekWalls} from '../site/dist/districts/creekfront.js';
import {lanternStudio,creekTitles} from '../site/dist/districts/creekshops.js';
import {marketLayer,shopExit} from '../site/dist/districts/marketplots.js';
import {decode,segments,lineDistance,contains,obstructed} from '../site/dist/districts/geography.js';
const read=n=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+n+'.json',import.meta.url)));
const data=read('courses'),{points,courses}=data;
let joins=0;
for(const [from,p] of points.entries()){
  const connections=onward(data,...p);
  const legs=courses.filter(([a,b])=>a===from||b===from);
  assert.equal(connections.filter(w=>!w.grove).length,legs.length);
  for(const w of connections){
    assert.deepEqual(w,restoreRoute(courses,{from,id:w.id}));
    assert.equal(w.from,from);
    assert(Math.hypot(w.points[0][0]-p[0],w.points[0][1]-p[1])<.08);
    assert(onward(data,...w.points[0]).some(a=>a.id===w.id&&a.from===from));
    joins++
  }
}
const walk=id=>restoreRoute(courses,{id,from:2}),a=walk('lanterns'),b=walk('lanternsback');
assert.deepEqual(a.points,b.points.slice().reverse());
assert.deepEqual(a.points,connect(courses,1,2).points.slice(-a.points.length));
assert.equal(restoreRoute(courses,{from:1,id:'lanterns'}),null);
assert.equal(restoreRoute([],{from:2,id:'lanternsback'}),null);
assert(Math.abs(a.length-751.4362)<.001);
assert.deepEqual(onward(data,...a.points[0]).map(w=>w.id),['wordwalkback','lanterns']);
const titles=creekScenes.map(v=>v.name).concat(lanternStudio.title,'장통교 호작도');
assert.deepEqual(wayStops(a).map(s=>s.pin.title),titles);
assert.deepEqual(wayStops(b).map(s=>s.pin.title),titles.slice().reverse());
const fs=['6-2','7-2'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const buildings=fs.filter(f=>f.kind==='b'),plots=buildings.filter(f=>f.booth?.creek);
const roads=fs.filter(f=>f.kind==='r'),water=fs.filter(f=>f.kind==='a');
const lines=segments(a.points),names=new Set(creekTitles);
const walls=new Map();
for(const f of buildings)for(const s of segments(f.p,true))walls.set([f.id,s.x,s.z].join(':'),{s,f});
for(const [key,row] of creekWalls){
  const {s,f}=walls.get(key);
  assert(!f.name&&!f.booth,key);
  assert(s.l/row.names.length>4.75,key);
  for(const name of row.names){assert(!names.has(name),name);names.add(name)}
}
assert.equal(plots.length,14);assert.equal(creekWalls.size,22);
for(const f of plots){
  const others=fs.filter(v=>v!==f);
  assert(!obstructed(fs,...shopExit(f)));
  for(const s of segments(f.p,true))for(let i=0;i<=25;i++){
    const x=s.x+s.dx*i/25,z=s.z+s.dz*i/25;
    assert(!obstructed(others,x,z));
    assert(roads.every(r=>r.lines.every(v=>lineDistance(x,z,v)>r.width/2+1.23)))
  }
}
assert(!obstructed(fs,...lanternStudio.door));assert(!obstructed(fs,...lanternStudio.spawn.slice(0,2)));
for(const e of creekScenes){
  assert(Math.min(...lines.map(s=>lineDistance(...e.spot,s)))<.012);
  const {target:[x,z],s,c}=e;
  const pose=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  for(let j=0;j<80;j++){
    const t=j*Math.PI/40;
    const q=pose(3.28*Math.sin(t),1.58*Math.cos(t));
    assert(water.some(f=>contains(f,...q)));
    assert(obstructed(fs,...q));
    assert(!roads.some(r=>(r.bridge||r.stones)&&r.lines.some(l=>lineDistance(...q,l)<r.width/2+2)))
  }
  const hero=pose(e.index===0?-1.938:1.57,e.index===1?5.238:7.416);
  assert(!obstructed(fs,...hero),e.name);
  assert(!obstructed(fs,...pose(0,e.index===1?14.78:18.69),true));
}
let samples=0;
for(const s of lines){
  const n=Math.ceil(s.l/.09);
  for(let i=0;i<=n;i++){
    assert(!obstructed(fs,s.x+s.dx*i/n,s.z+s.dz*i/n));samples++
  }
}
console.log('PASS',joins,'joins,',samples,'footway samples,',plots.length,'plots,',creekWalls.size,'walls,',names.size,'titles')
