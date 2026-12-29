// Pure collision audit. The browser tests separately exercise loading and controls.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {unpack,decode,size,cell,slice,obstructed,extent,contains} from '../site/dist/districts/geography.js';
const read=name=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+name+'.json',import.meta.url)));
const {points,courses}=read('courses'),tiles=new Map(),seen=new Set([0]);
let key='',features=[],checks=0,transitions=0;
function check(x,z){
  assert(x>0&&x<extent[0]&&z>0&&z<extent[1]);
  const ix=Math.floor(x/cell)*cell,iz=Math.floor(z/cell)*cell;
  if(key!==ix+','+iz){
    key=ix+','+iz;transitions++;
    const id=Math.floor(x/size)+'-'+Math.floor(z/size);
    if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
    features=slice(tiles.get(id),ix,iz,cell)
  }
  checks++;assert(!obstructed(features,x,z),'blocked at '+x+', '+z)
}
for(const [a,b,length,line] of courses){
  const p=unpack(line),before=checks;
  for(const [i,end] of [[a,p[0]],[b,p.at(-1)]])assert(Math.hypot(points[i][0]-end[0],points[i][1]-end[1])<.08);
  for(let j=1;j<p.length;j++){
    const [x,z]=p[j-1],[u,v]=p[j],n=Math.ceil(Math.hypot(u-x,v-z)/.16);
    for(let k=0;k<n;k++)check(x+(u-x)*k/n,z+(v-z)*k/n)
  }
  check(...p.at(-1));console.log(a,b,length+'m',checks-before)
}
for(let j=0;j<points.length;j++)for(const [a,b] of courses)if(seen.has(a)||seen.has(b)){seen.add(a);seen.add(b)}
assert.equal(points.length,10);assert.equal(seen.size,points.length);
let banks=0,bridges=0,walls=0;
for(const features of tiles.values()){
  const water=features.filter(f=>f.kind==='a');
  for(const f of features){
    if(f.kind==='b'&&contains(f,f.cx,f.cz)&&obstructed([f],f.cx,f.cz))walls++;
    if(f.kind!=='r'||!f.bridge)continue;
    for(const s of f.lines){
      const x=s.x+s.dx/2,z=s.z+s.dz/2;
      if(!water.some(a=>contains(a,x,z)))continue;
      assert(obstructed(water,x,z));banks++;
      assert(!obstructed([f,...water],x,z));bridges++
    }
  }
}
assert(bridges>0&&walls>0&&banks>0);
console.log({checks,transitions,tiles:tiles.size,starts:seen.size,bridges,banks,walls});
