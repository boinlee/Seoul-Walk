import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,connect,onward} from '../site/dist/courseplan.js';
import {marketLayer,shopExit} from '../site/dist/districts/marketplots.js';
import {decode,obstructed,segments,lineDistance,slice} from '../site/dist/districts/geography.js';
import {cartPins,cartGoods,cartRecord,cartSight,snackStamp,needleShop,spoolCat,sewingRows,stitchStarts,sewingClear,pair} from '../site/dist/districts/sindang.js';
import {wayStops} from '../site/dist/waystops.js';
import {pinnedRibbon,fasten} from '../site/dist/ribbons.js';
const load=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const data=load('courses'),{courses}=data,walk=id=>restoreRoute(courses,{id,from:5});
const features=new Map();
for(const id of ['9-2','10-2'])for(const f of [...decode(load(id)),...marketLayer(id)])features.set(f.kind+f.id,f);
const all=[...features.values()],lots=all.filter(f=>f.booth?.sewing);
assert.equal(lots.length,15);
assert.equal(new Set(sewingRows.map(r=>r[6])).size,lots.length);
for(const f of lots){
  const b=f.booth,area=slice(all,b.x-12,b.z-12,24);
  assert(!b.inlet&&!b.east&&!b.creek&&!b.ahyeon&&!b.mapo);
  assert(obstructed(area,f.cx,f.cz));
  assert(!obstructed(area,...shopExit(f)),'saved exit '+b.metres);
  for(const [x,z] of f.p){
    assert(!obstructed(area.filter(q=>q!==f),x,z),'corner '+b.metres);
    assert(!area.some(q=>q.kind==='r'&&q.lines.some(s=>lineDistance(x,z,s)<q.width/2)),'road '+b.metres)
  }
}
const r=walk('ribbonwalk'),s=walk('ribbonwalkback'),trunk=connect(courses,5,8);
assert.deepEqual(r.points.slice(1),trunk.points.slice(99,135));
assert.deepEqual(s.points,[...r.points].reverse());
assert.deepEqual(r.points[0],walk('clothwalk').points.at(-1));
assert.deepEqual(r.points.at(-1),walk('platform').points[0]);
assert.deepEqual(onward(data,...r.points.at(-1)).map(v=>v.id),['ribbonwalkback','platform','globewalk']);
assert.equal(restoreRoute(courses,{id:r.id,from:8}),null);
assert.equal(restoreRoute([],{id:r.id,from:5}),null);
assert(Math.abs(r.length-833.279)<.001);
const names=[needleShop.title,spoolCat.name,...cartPins.map(p=>p.title)];
for(const path of [r,trunk,connect(courses,7,9)])assert.deepEqual(wayStops(path).map(q=>q.pin.title).filter(t=>names.includes(t)),names);
assert.deepEqual(wayStops(s).map(q=>q.pin.title),[...names].reverse());
for(const id of ['clothwalk','clothwalkback','bangsan','bangsanback']){
  assert(!wayStops(walk(id)).some(q=>q.pin.title===needleShop.title),'stop beyond DDP '+id)
}
const goods=[[9976.11,2762.6],[10017.29,2756.31],[10427.86,2696.62]].map(([x,z])=>cartGoods(x,z,1));
assert.deepEqual(goods.map(g=>g.dialog[0]),['조각보','찹쌀떡','꼬치 어묵']);
assert.equal(cartGoods(10427.86,2696.62,0),undefined);
assert.equal(cartGoods(10426,2696.62,1),undefined);
for(const [i,pin] of cartPins.entries()){
  assert.equal(cartGoods(pin.x,pin.z,1).dialog[0],pin.title);
  assert.equal(cartSight(pin.x,pin.z),false);
  const entry=wayStops(r).find(s=>s.pin.title===pin.title);
  assert(entry.gap<4&&entry.gap>2);
  assert.equal(cartRecord(goods.slice(0,i).map(g=>g.dialog[3][0])).next,pin.title)
}
for(const [x,z] of [[9976.5636,2768.4584],[10018.1491,2762.127]])assert(cartSight(x,z));
for(let i=0;i<8;i++){
  const found=goods.map((g,j)=>g.dialog[3+((i>>j)&1)][0]);
  for(let n=0;n<=3;n++){
    const record=cartRecord(found.slice(0,n).flatMap(item=>[item,item]));
    assert.deepEqual(record,{stamp:snackStamp,total:3,count:n,next:cartPins[n]?.title})
  }
}
assert.equal(cartRecord(goods[1].dialog.slice(3).map(row=>row[0])).count,1);
let n=0;
for(const seg of segments(r.points)){
  const area=slice(all,Math.min(seg.x,seg.x+seg.dx)-2,Math.min(seg.z,seg.z+seg.dz)-2,seg.l+4);
  const count=Math.ceil(seg.l/.1);
  for(let j=0;j<=count;j++){
    const x=seg.x+seg.dx*j/count,z=seg.z+seg.dz*j/count;
    assert(!obstructed(area,x,z),[x,z].join());n++
  }
}
for(const p of [needleShop.door,needleShop.at(.975,2.133),needleShop.at(.31,6.6),spoolCat.spot,
    spoolCat.at(-1.26,1.55),...stitchStarts.slice(2).map(r=>r.slice(2,4))]){
  assert(sewingClear(...p));assert(!obstructed(all,...p),p.join())
}
const diary={collection:['배꽃 리본'],ribbon:'배꽃 리본'};
for(const item of pair){
  assert(fasten(diary,item.name,()=>true));
  assert.equal(pinnedRibbon(diary),item)
}
assert.equal(diary.collection.length,3);
console.log('PASS',n,'walk samples ·',lots.length,'plots · round trip, both joins, pins and ribbon case')
