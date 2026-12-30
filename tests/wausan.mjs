import {clearStage} from '../site/dist/districts/redplots.js';
import {fair,panels,panelNumber,marks,mark,countMarks,unvisited} from '../site/dist/districts/redfair.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {decode,segments,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {comic,bakery,sideTables} from '../site/dist/districts/wausan.js';
import {nextTrails} from '../site/dist/districts/hillpath.js';
import {exitDisplay,installationAt,glance} from '../site/dist/districts/transfer.js';
import {wowWalls} from '../site/dist/districts/wausanshops.js';
import {wowFronts,printWalls} from '../site/dist/districts/wausanfronts.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const trail=(id,from=7)=>restoreRoute(courses,{from,id});
const a=trail('wausan'),b=trail('wausanback');
assert(Math.abs(a.length-1369.13)<.01);
assert.deepEqual(a.points.slice().reverse(),b.points);
assert.equal(trail('wausan',1),null);
assert.equal(trail('wausanback',0),null);
assert.equal(restoreRoute([],{from:7,id:'wausan'}),null);
assert.deepEqual(nextTrails(...comic.spot),[]);
const complete=connect(courses,7,1);
const walks=[a,trail('sinchon'),trail('hillwalk'),trail('saemunan',1)];
const joined=[walks[0].points[0]];
for(const [i,walk] of walks.entries()){
  assert.deepEqual(joined.at(-1),walk.points[0]);
  if(i){
    const options=nextTrails(...walk.points[0]).map(([from,id])=>trail(id,from));
    assert(options.some(w=>w.id===walk.id));
    assert(options.some(w=>w.id===walks[i-1].id+'back'))
  }
  joined.push(...walk.points.slice(1))
}
assert.deepEqual(joined,complete.points);
const pins=wayStops(a);
assert.deepEqual(pins.map(s=>s.pin.title),['홍대 레드로드',...fair.map(m=>m.pin.title),comic.name,bakery.title,'동교동 별고래','강의실 레코드','파랑 만화방','하교 기타']);
assert.deepEqual(pins.map(s=>s.pin.title).reverse(),wayStops(b).map(s=>s.pin.title));
const blocks=['1-3','2-3','3-3','1-4','2-4'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const walls=new Map();
for(const f of blocks)if(f.kind==='b'&&!f.booth)for(const s of segments(f.p,true))walls.set([f.id,s.x,s.z].join(':'),s);
const numbers=new Set();
for(const [id,[x,z,i]] of panels){
  const key=[id,x,z].join(':');
  assert(walls.get(key)?.l>=3.64,key);
  assert(!wowWalls.has(key),key);
  assert.equal(panelNumber(id,x,z),i);
  assert.equal(panelNumber(id,x,z+1),undefined);
  numbers.add(i)
}
assert.deepEqual([...numbers].sort(),[0,1,2,3,4,5,6]);
assert.deepEqual(marks({redMarks:'112222'}),[0,0,0,0,0,0]);
assert.deepEqual(marks({redMarks:[2,1.2,-1,0,1,3,1]}),[2,0,0,0,1,0]);
const book={};
assert.equal(mark(book,6,1),false);assert.equal(mark(book,2,3),false);
assert.deepEqual(book,{});
for(const {index:i,pin} of fair){
  assert(!obstructed(blocks,pin.x,pin.z),pin.title);
  assert.deepEqual(clearStage(pin.x,pin.z),[pin.x,pin.z]);
  assert(mark(book,i,1));assert(mark(book,i,2));
  assert.equal(countMarks(book),i+1);
  assert.equal(unvisited(book,i)[0],fair[i+1])
}
assert.deepEqual(marks(book),[2,2,2,2,2,2]);
const names=new Set(),path=segments(a.points);
assert.equal(wowWalls.size,wowFronts.length);
for(const [key,{bays}] of wowWalls){
  const s=walls.get(key);
  assert(s,key);assert(s.l/bays.length>4.1,key);
  for(const g of bays){
    assert(g.blade&&g.caption&&!g.name.includes('undefined')&&!names.has(g.name),g.name);
    names.add(g.name)
  }
}
assert.equal(names.size,141);
assert.equal(new Set(printWalls.map(row=>row.join(':'))).size,6);
for(const row of printWalls){
  const key=row.join(':');
  assert(walls.get(key)?.l>=3.64,key);
  assert(!wowWalls.has(key),key)
}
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
for(const e of [comic,bakery,...sideTables]){
  if(!e.d)assert(Math.min(...path.map(s=>lineDistance(...e.spot,s)))<.01);
  assert.deepEqual(exitDisplay(...e.spot),e.spot);
  assert.equal(installationAt(...e.target),e);
  assert(!obstructed(blocks,...exitDisplay(...e.target)));
  for(let j=-20;j<=20;j++)for(const side of [-1,1]){
    for(const [u,v] of [[j/20,side],[side,j/20]]){
      const [x,z]=e.at(u*(e.span+.1),v*(e.depth+.1));
      assert(!obstructed(blocks,x,z),e.key+' rim '+j);
      assert(roads.every(f=>f.lines.every(s=>lineDistance(x,z,s)>f.width/2+.3)))
    }
  }
}
assert(!obstructed(blocks,...bakery.door));
console.log('PASS',count,'walk samples,',wowWalls.size,'walls,',names.size,'displays,',complete.length,'m, 3 joins')
