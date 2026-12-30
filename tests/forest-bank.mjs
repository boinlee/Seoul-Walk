import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {northDocks,northLane,northStop} from '../site/dist/districts/northbank.js';
import {lake} from '../site/dist/districts/forestpath.js';
import {southApproach} from '../site/dist/districts/jamsilway.js';
import {lakeTrail} from '../site/dist/districts/ilgam-data.js';
import {dockStarts,placeAt} from '../site/dist/districts/forestbank.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {decode,slice,segments,lineDistance,obstructed} from '../site/dist/districts/geography.js';

const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=load('courses'),cache=new Map(),blocks=new Map(),west=northDocks[0],east=northDocks.at(-1);
const walk=(from,id)=>restoreRoute(data.courses,{from,id});
const links=p=>onward(data,...p).map(w=>w.id);
let tested=0;
for(const [id,from,length,start,end] of [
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
console.log('PASS 10 reversible walks, 4 rental forecourts, exact lane crossing,',tested,'collision samples')
