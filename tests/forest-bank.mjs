import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {northDocks,northLane,northStop} from '../site/dist/districts/northbank.js';
import {southDocks,rideWay} from '../site/dist/districts/cyclepath.js';
import {lake} from '../site/dist/districts/forestpath.js';
import {southApproach} from '../site/dist/districts/jamsilway.js';
import {lakeTrail} from '../site/dist/districts/ilgam-data.js';
import {dockStarts,placeAt} from '../site/dist/districts/forestbank.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {decode,slice,segments,lineDistance,obstructed,unpack} from '../site/dist/districts/geography.js';

const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=load('courses'),cache=new Map(),blocks=new Map(),west=northDocks[0],east=northDocks.at(-1);
const walk=(from,id)=>restoreRoute(data.courses,{from,id});
const links=p=>onward(data,...p).map(w=>w.id);
let tested=0;
for(const [id,from,length,start,end] of [
  ['mapowalk',7,1878,[2089.3,3967.4],[2536.996,5208.141]],
  ['wingwalk',6,1536.27,[2536.996,5208.141],southDocks[0].door],
  ['sogangpark',6,1204.92,southDocks[0].door,[2972.8,6817.4]],
  ['mulbitpark',6,616.27,southDocks[1].door,[2972.8,6817.4]],
  ['narugate',6,100.42,southDocks[2].door,[2972.8,6817.4]],
  ['ttukwalk',8,2147.97,northDocks[1].door,lakeTrail[0]],
  ['jaybank',8,2026.35,northDocks[2].door,lakeTrail.at(-1)],
  ['grovebank',8,1247.67,lake,west.door],
  ['dockbridge',9,1079.07,east.door,southApproach],
  ['dockstreet',9,1110.65,east.door,lakeTrail.at(-1)]
]){
  const f=walk(from,id),b=walk(from,id+'back');
  assert.deepEqual(f.points[0],start);assert.deepEqual(f.points.at(-1),end);
  assert.deepEqual(f.points.slice().reverse(),b.points);
  for(const w of [f,b]){
    assert(Math.abs(w.length-length)<.01);
    assert.equal(walk(17-from,w.id),null);
    assert.deepEqual(onward(data,...w.points[0]).find(v=>v.id===w.id),w);
    assert.equal(wayStops(w).some(s=>s.pin===northStop),id==='jaybank');
    assert.equal(dockStarts(from).find(q=>q[0]===w.id)[1],w.grove.labels[0]+' → '+w.title)
  }
  for(const {x,z,dx,dz,l} of segments(f.points)){
    assert(l>.15);
    for(let d=0;d<l;d+=.13){
      const a=x+d*dx/l,b=z+d*dz/l,i=Math.floor(a/1024),j=Math.floor(b/1024),key=i+'-'+j;
      if(!cache.has(key))cache.set(key,[...decode(load(key)),...marketLayer(key)]);
      const X=Math.floor(a/48)*48,Z=Math.floor(b/48)*48,block=key+':'+X+','+Z;
      if(!blocks.has(block))blocks.set(block,slice(cache.get(key),X-2,Z-2,52));
      const rows=blocks.get(block);
      assert(!obstructed(rows,a,b),id+' '+[a,b]);
      tested++
    }
  }
}
const cross=walk(9,'dockbridge').points[2];
assert.deepEqual(cross,walk(9,'dockstreet').points[2]);
for(const path of [[northLane.at(-1),[16681.2,6881.3]],walk(9,'otterwalk').points])
  assert(segments(path).some(s=>lineDistance(...cross,s)<1e-6));
assert.deepEqual(links(lake),['forestback','grovebank']);
for(const [i,d] of northDocks.entries()){
  const spawn=d.start.slice(2,4);
  assert.deepEqual(links(d.door),links(spawn));
  assert.deepEqual(links(spawn),[['grovebankback'],['ttukwalk'],['jaybank'],['dockstreet','dockbridge']][i]);
  assert.equal(placeAt(...spawn),d.name+' 대여소');
  assert.deepEqual(links([spawn[0]+2*d.c,spawn[1]-2*d.s]),[]);
  assert.deepEqual(links([d.x,d.z]),[])
}
// The raw extract retains a few bends omitted from the compressed tile.
// Check both the south lane and the short crossing at the bridge.
const bridge=walk(6,'mulbitpark').points;
for(const [road,indices] of [[99837,[13,14,15]],[181464,[16]],[8529,[17]]]){
  const centerline=segments(unpack(load('2-6').find(([type,id])=>type==='r'&&id===road).at(-1)));
  for(const i of indices)assert(centerline.some(s=>lineDistance(...bridge[i],s)<.16))
}
const parkRoutes=['sogangpark','mulbitpark','narugate'];
assert.equal(placeAt(...data.points[6]),'여의도한강공원');
assert.equal(placeAt(...walk(6,'mulbitpark').grove.pins[1]),'마포대교 아래');
assert.equal(placeAt(...walk(6,'sogangpark').grove.pins[1]),'물빛무대 갈림길');
assert.deepEqual(links(data.points[6]),[...parkRoutes.map(id=>id+'back'),'yeouiwalkback','7-6','3-6']);
for(const [i,d] of southDocks.entries()){
  for(const start of southDocks.filter(other=>other!==d)){
    const r=rideWay(start.id,d.id);
    assert.deepEqual(links(r.points.at(-1)),i===0?['wingwalkback','sogangpark']:[parkRoutes[i]]);
    assert.deepEqual(r.points.at(-1),walk(6,parkRoutes[i]).points[0])
  }
  assert.equal(placeAt(...d.door),d.name+' 대여소');
  assert.deepEqual(links([d.x,d.z]),[]);
  assert.equal(walk(8,parkRoutes[i]),null);
  assert.equal(walk(9,parkRoutes[i]+'back'),null)
}
assert.equal(restoreRoute([],{from:6,id:'mulbitpark'}),null);
console.log('PASS 20 reversible walks, 7 rental forecourts, exact lane crossing,',tested,'collision samples')
