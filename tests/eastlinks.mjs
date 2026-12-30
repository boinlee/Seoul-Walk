import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cell,size,decode,slice,segments,obstructed} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {connect,onward,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {littleStart,railShops,ticketNumber,tinyTrain} from '../site/dist/districts/littleline.js';
import {stationRows} from '../site/dist/districts/stationfront.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=read('courses'),{courses}=data,route=connect(courses,8,9);
const trip=(from,id)=>restoreRoute(courses,{from,id});
const chain=[[8,'stationwalk'],[8,'aquarium'],[8,'naruspan'],[9,'songpawalkback'],[9,'postcardwalkback']];
const full=[];
for(const [from,id] of chain){
  const w=trip(from,id);
  if(full.length)assert.deepEqual(full.at(-1),w.points[0]);
  full.push(...w.points.slice(full.length?1:0))
}
assert.deepEqual(full,route.points);
for(const [id,first,last,metres,rev] of [
  ['stationwalk',0,4,227.89,8],['jayanglink',43,49,423.52,8],['naruspan',49,96,1743.30,9]
]){
  const f=trip(8,id),b=trip(rev,id+'back');
  assert.deepEqual(f.points,route.points.slice(first,last+1));
  assert.deepEqual(f.points,b.points.slice().reverse());
  assert.equal(trip(1,id),null);assert.equal(restoreRoute([],{from:8,id}),null);
  for(const w of [f,b]){
    assert(Math.abs(w.length-metres)<.01);
    const [x,z]=w.points[0],choices=onward(data,x,z).filter(t=>t.id===w.id);
    assert.deepEqual(choices,[w]);
    assert(!onward(data,x+2,z).some(t=>t.id===w.id))
  }
}
const titles=wayStops(trip(8,'stationwalk')).map(v=>v.pin.title);
assert.deepEqual(titles,['반달 시계점','여행자 가방점','성수역 작은 기차','세 칸 사진관']);
assert.deepEqual(wayStops(trip(8,'stationwalkback')).map(v=>v.pin.title),titles.slice().reverse());
assert.deepEqual([-1,0,1,2,3,1.1,'2',null].map(ticketNumber),[0,0,1,2,0,0,0,0]);

const tiles=new Map(),cells=new Map();
function near(x,z){
  const id=Math.floor(x/size)+'-'+Math.floor(z/size);
  if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
  const a=Math.floor(x/cell)*cell,b=Math.floor(z/cell)*cell,key=a+'/'+b;
  if(!cells.has(key))cells.set(key,slice(tiles.get(id),a,b,cell));
  return cells.get(key)
}
let checks=0;
function open(x,z){
  checks++;assert(!obstructed(near(x,z),x,z),'blocked at '+x+','+z)
}
function walk(points){
  for(const s of segments(points)){
    const n=Math.ceil(s.l/.1);
    for(let i=0;i<=n;i++)open(s.x+s.dx*i/n,s.z+s.dz*i/n)
  }
}

walk(full);
const courseSamples=checks;
const names=stationRows.flatMap(row=>row.stores.map(v=>v.name));
assert.equal(names.length,26);assert.equal(new Set(names).size,names.length);
let merchants=0;
for(const {id,x,z,stores} of stationRows){
  const f=near(x,z).find(q=>q.id===id),lines=segments(f.p,true);
  const edge=lines.find(v=>v.x===x&&v.z===z);
  const side=Math.sign(lines.reduce((a,q)=>a+q.x*q.dz-q.z*q.dx,0));
  for(const [j,item] of stores.entries()){
    const host=railShops.find(v=>v.title===item.name);
    if(!host)continue;
    merchants++;
    const t=(j+.5)/stores.length;
    assert(Math.hypot(host.x-x-t*edge.dx,host.z-z-t*edge.dz)<.01);
    assert(Math.abs(host.angle-Math.atan2(side*edge.dz,-side*edge.dx))<.00001);
    walk([host.start.slice(2,4),host.door]);
    assert(Math.hypot(host.start[2]-host.door[0],host.start[3]-host.door[1])<host.pin.range)
  }
}
assert.equal(merchants,3);
const [x,z]=tinyTrain.target;
const wall=segments(near(x,z).find(v=>v.id===5849900).p,true)[0],t=19.5/Math.ceil(wall.l/7.15);
assert(Math.hypot(wall.x+wall.dx*t-x,wall.z+wall.dz*t-z)<.01);
assert.deepEqual(littleStart.slice(2,4),tinyTrain.spot);
open(...tinyTrain.spot);
console.log('PASS Seongsu to Jamsil',{metres:route.length,courseSamples,checks,merchants,fronts:names.length});
