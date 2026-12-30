import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {decode,segments,lineDistance,obstructed,slice} from '../site/dist/districts/geography.js';
import {stampGarden} from '../site/dist/districts/airmail.js';
import {stampWalk} from '../site/dist/districts/kitepath.js';
import {letterShops,kiosks,letterSigns,postSpace} from '../site/dist/districts/poststops.js';
import {papers,completeSheet,pickPaper,ownedPapers} from '../site/dist/districts/cloudstamps.js';
import {bankTrail} from '../site/dist/districts/jungnang-data.js';

const read=name=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+name+'.json',import.meta.url)));
const data=read('courses'),route=(id,from=8)=>restoreRoute(data.courses,{id,from});
const path=route('postwalk'),back=route('postwalkback');
assert.deepEqual(path.points,bankTrail.slice(18));
assert.deepEqual(back.points,path.points.slice().reverse());
const a=route('stampoffice'),b=route('stampstation');
assert.equal(stampWalk('postwalk'),null);
assert.deepEqual(onward(data,...stampGarden.spot).map(q=>q.id),[b.id,a.id]);
for(const r of [a,b]){
  assert.equal(route(r.id,5),null);
  assert.deepEqual(r,stampWalk(r.id));
  assert.deepEqual(r.points[0],stampGarden.spot)
}
assert.deepEqual([...a.points.slice(1).reverse(),...b.points.slice(1)],path.points);
assert(Math.abs(a.remaining[0]+b.remaining[0]-path.remaining[0])<.001);
const names=r=>wayStops(r).map(q=>q.pin.title);
const stops=['성동교 숲 우체국',letterShops[0].title,stampGarden.name,letterShops[1].title];
assert.deepEqual(names(path),stops);assert.deepEqual(names(back),stops.slice().reverse());
assert.deepEqual(names(a),stops.slice(0,2).reverse());assert.deepEqual(names(b),stops.slice(-1));
for(const r of [path,back])assert(wayStops(r).find(q=>q.pin.title===stampGarden.name).gap<.002);
const features=decode(read('12-4')),roads=features.filter(f=>f.kind==='r');
let clearance=Infinity,samples=0;
for(const p of [...letterShops,...kiosks,...letterSigns]){
  const nearby=slice(features,p.x-7,p.z-7,14),width=p.title?3.68:p.ahead?.29:2.67;
  assert(postSpace(p.x,p.z));
  const depth=p.title?1.64:p.ahead?1.15:.78;
  for(let j=-12;j<=12;j++)for(let k=-6;k<=6;k++){
    const [x,z]=p.at(width*j/12,depth*k/6);
    assert(!obstructed(nearby,x,z),[x,z].join(','));
    for(const r of roads)for(const line of r.lines)clearance=Math.min(clearance,lineDistance(x,z,line)-r.width/2);
    samples++
  }
}
assert(clearance>.04,clearance);
for(const r of [a,b])for(const s of segments(r.points)){
  const near=slice(features,Math.min(s.x,s.x+s.dx)-1,Math.min(s.z,s.z+s.dz)-1,s.l+2);
  const steps=Math.ceil(s.l/.1);
  for(let i=0;i<=steps;i++)assert(!obstructed(near,s.x+s.dx*i/steps,s.z+s.dz*i/steps))
}
const book={collection:['기존 산책 도장'],cloudPapers:'old'};
assert.equal(ownedPapers(book).size,0);
for(const i of [null,'1',-1,3,2.1])assert(!pickPaper(book,i,()=>true));
for(const i of [2,1,2]){
  assert(pickPaper(book,i,()=>true));assert(!book.collection.includes(completeSheet))
}
const before=structuredClone(book);
assert(!pickPaper(book,0,()=>false));assert.deepEqual(book,before);
assert(pickPaper(book,0,()=>true));assert.equal(book.cloudStamp,0);
assert.deepEqual(book.cloudPapers,[2,1,0]);
assert.equal(book.collection.length,2+papers.length);assert(book.collection.includes(completeSheet));
console.log('PASS',path.remaining[0].toFixed(2),'m,',samples,'fixture samples, road clearance',clearance.toFixed(2),'m, two onward routes, stamp collection rollback')
