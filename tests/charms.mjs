import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {connect,onward,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {segments,decode,obstructed,slice} from '../site/dist/districts/geography.js';
import {charmShops,charmCase,charmStops,companionStarts,clasp,friends,wornCharm,charmStamp,charmClear} from '../site/dist/districts/companionwalk.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=read('courses'),{courses}=data;
const features=['1-3','2-3','3-3','1-4','2-4'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const route=id=>restoreRoute(courses,{from:7,id});
const city=connect(courses,7,1),legs=['westtoy','charmwalk','easttoy'].map(route);
assert.equal(companionStarts.length,6);
const original=route('wausan').points.concat(route('sinchon').points.slice(1));
const joined=legs.flatMap((r,i)=>r.points.slice(i?1:0));
assert.deepEqual(joined,original);
assert.deepEqual(joined,city.points.slice(0,joined.length));
assert.equal(restoreRoute(courses,{from:1,id:'easttoy'}),null);
for(const leg of legs){
  const r=route(leg.id+'back');
  assert.deepEqual(leg.points,r.points.slice().reverse());
  assert.deepEqual(wayStops(leg).map(v=>v.pin.title),wayStops(r).map(v=>v.pin.title).reverse());
  for(const w of [leg,r]){
    assert(onward(data,...w.points[0]).some(v=>v.id===w.id));
    const links=onward(data,...w.points.at(-1));
    assert(links.some(q=>q.id!==leg.id&&q.id!==r.id&&q.points[0].every((v,j)=>Math.abs(v-w.points.at(-1)[j])<1)))
  }
}
const pins=r=>wayStops(r).map(v=>v.pin.title);
assert.deepEqual(legs.flatMap(pins),pins(city).slice(0,legs.flatMap(pins).length));
for(const r of [city,legs[1],connect(courses,7,9)]){
  assert.deepEqual(pins(r).filter(v=>charmStops.includes(v)),charmStops);
}
const visits=wayStops(city).filter(s=>['동교동 별고래',...charmStops,'오월서림'].includes(s.pin.title));
const gaps=visits.slice(1).map((v,i)=>Math.round(visits[i].remaining-v.remaining));
assert.equal(gaps.length,6);assert(Math.max(...gaps)<180);
let checks=0;
for(const [j,b] of charmShops.entries()){
  const {building,bay,count,angle,x,z,door,at,pin,start}=b;
  const tile=features.find(v=>v.id===building);
  const edge=segments(tile.p,true).find(s=>{
    const t=(bay+.5)/count,v=j>=3 ? .089 : 0;
    return Math.hypot(s.x+t*s.dx+v*Math.sin(angle)-x,s.z+t*s.dz+v*Math.cos(angle)-z)<.001
  });
  assert(edge,b.title);assert(Math.abs(edge.dx*Math.sin(angle)+edge.dz*Math.cos(angle))<.001);
  assert(Math.hypot(start[2]-door[0],start[3]-door[1])<pin.range);
  const block=slice(features,x-13,z-13,26);
  for(let i=0;i<=90;i++){
    const p=at(.48-1.03*i/90,1.33+2.94*i/90);
    assert(charmClear(...p)&&!obstructed(block,...p));checks++
  }
  for(const a of [-.54,-.27,0,.27,.54])for(let j=1;j<=84;j++){
    const p=at(8.348*Math.sin(a)*j/84,8.348*Math.cos(a)*j/84);
    assert(!obstructed(block,...p,true));checks++
  }
}
let samples=0;
for(const s of segments(joined)){
  const block=slice(features,Math.min(s.x,s.x+s.dx)-1,Math.min(s.z,s.z+s.dz)-1,s.l+2);
  const n=Math.ceil(s.l/.1);
  for(let i=0;i<=n;i++){assert(!obstructed(block,s.x+i*s.dx/n,s.z+i*s.dz/n));samples++}
}
for(let mask=0;mask<32;mask++){
  const d={collection:['기존 기념품'],ribbon:'배꽃 리본'},pass=()=>true;
  for(const [i,b] of charmShops.entries()){
    const name=b.styles[mask>>i&1].name;
    assert(!clasp(d,name,pass));assert(clasp(d,name,pass,true));assert(clasp(d,name,pass,true));
    assert.equal(friends(d).length,i+1);assert.equal(charmCase(d).length,i+1);
    assert.equal(wornCharm(d).name,name);assert.equal(d.collection.includes(charmStamp),i===4)
  }
  const before=structuredClone(d);assert(!clasp(d,'invalid',pass,true));
  assert(!clasp(d,charmShops[0].styles[1-(mask&1)].name,()=>false,true));assert.deepEqual(d,before);
  assert(!clasp(d,null,()=>false));assert.deepEqual(d,before);
  for(const b of charmShops)for(const t of b.styles)assert(clasp(d,t.name,pass,true));
  assert.equal(d.collection.filter(v=>v===charmStamp).length,1);
  assert.equal(charmCase(d).length,10);assert(clasp(d,null,pass));assert(!wornCharm(d));
  assert.equal(d.collection[0],'기존 기념품');assert.equal(d.ribbon,'배꽃 리본')
}
console.log('PASS',samples,'walk samples,',checks,'door and camera samples, 32 sets, three linked routes. Gaps',gaps)
