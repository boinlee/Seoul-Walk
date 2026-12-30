// Footways are the original line in the map pack. Keep the book, pad and
// all fitted displays off that line, including the two adjoining walks.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {decode,segments,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {hillScenes,nextTrails,altitude} from '../site/dist/districts/hillpath.js';
import {exitDisplay,installationAt,glance} from '../site/dist/districts/transfer.js';
import {hillWalls} from '../site/dist/districts/hillshops.js';
import {hillFronts} from '../site/dist/districts/hillfronts.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const trail=(id,from=7)=>restoreRoute(courses,{from,id});
const a=trail('hillwalk'),b=trail('hillwalkback');
assert(Math.abs(a.length-2328.54)<.01);
assert.deepEqual(a.points.slice().reverse(),b.points);
assert.equal(trail('hillwalk',1),null);
assert.equal(trail('hillwalkback',0),null);
assert.equal(restoreRoute([],{from:7,id:'hillwalk'}),null);
assert.deepEqual(nextTrails(...hillScenes[0].spot),[[7,'threadwalkback']]);
const complete=connect(courses,7,1),prev=trail('sinchon'),next=trail('saemunan',1);
for(const [walk,other] of [[prev,a],[a,next],[trail('saemunanback',1),b],[b,trail('sinchonback')]]){
  const end=walk.points.at(-1);
  assert.deepEqual(end,other.points[0]);
  assert(nextTrails(...end).some(([from,id])=>other.id===id&&other.from===from))
}
const joined=prev.points.slice(0,-1).concat(a.points.slice(0,-1),next.points);
assert.deepEqual(joined,complete.points.slice(-joined.length));
const pins=wayStops(a);
assert.deepEqual(pins.map(s=>s.pin.title),['옷장길의 실타래','배꽃 리본 가게','담장 위의 나비','지붕 위의 초승달','북아현의 선물','북아현 팝업북','북아현 그림방','북아현 달토끼','고갯길 단풍여우','경기대 구름고래','충정로 고양이 열기구','충정로 필름상회','서대문역 회전목마']);
assert.deepEqual(pins.map(s=>s.pin.title).reverse(),wayStops(b).map(s=>s.pin.title));
const blocks=['3-3','4-3','4-2','5-3','5-2'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const walls=new Map();
for(const f of blocks)if(f.kind==='b'&&!f.booth)for(const s of segments(f.p,true))walls.set([f.id,s.x,s.z].join(':'),s);
const names=new Set(),path=segments(a.points);
assert.equal(hillWalls.size,hillFronts.length);
for(const [key,{goods}] of hillWalls){
  const s=walls.get(key);
  assert(s,key);assert(s.l/goods.length>4.4,key);
  for(const g of goods){
    assert(g.item&&g.caption&&!g.name.includes('undefined')&&!names.has(g.name),g.name);
    names.add(g.name)
  }
}
assert.equal(names.size,132);
let count=0;
for(const s of path){
  const near=blocks.filter(f=>f.x1<Math.max(s.x,s.x+s.dx)+2&&f.x2>Math.min(s.x,s.x+s.dx)-2&&
    f.z1<Math.max(s.z,s.z+s.dz)+2&&f.z2>Math.min(s.z,s.z+s.dz)-2);
  const n=Math.ceil(s.l/.1);
  for(let i=0;i<=n;i++){
    const x=s.x+s.dx*i/n,z=s.z+s.dz*i/n;
    assert(!obstructed(near,x,z),x+', '+z);
    assert(Math.abs(glance(x,z,s.dx,s.dz))<=.867);
    count++
  }
}
const roads=blocks.filter(f=>f.kind==='r');
for(const e of hillScenes){
  assert(Math.min(...path.map(s=>lineDistance(...e.spot,s)))<.01);
  assert.deepEqual(exitDisplay(...e.spot),e.spot);
  assert.equal(installationAt(...e.target),e);
  assert(!obstructed(blocks,...exitDisplay(...e.target)));
  for(let j=0;j<=80;j++){
    const a=j*Math.PI/40;
    const u=e.key==='popbook'?Math.sign(Math.cos(a))*e.half:e.half*Math.cos(a);
    const v=e.depth*Math.sin(a);
    const x=e.target[0]+(u*e.c+v*e.s)*1.04,z=e.target[1]+(v*e.c-u*e.s)*1.04;
    assert(!obstructed(blocks,x,z),e.key+' rim '+j);
    assert(roads.every(f=>f.lines.every(s=>lineDistance(x,z,s)>f.width/2+.3)))
  }
}
for(let t=0;t<=18;t+=.025){
  const lift=altitude(t,0)-altitude(t,t);
  assert(lift>=0&&lift<25.001);
  if(t>=6.7)assert(Math.abs(lift-25)<.001)
}
console.log('PASS',count,'walk samples,',hillWalls.size,'walls,',names.size,'displays, 4 joins, 2 exhibits')
