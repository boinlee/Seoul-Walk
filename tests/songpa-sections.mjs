import {beds,windGarden} from '../site/dist/districts/windpath.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,onward} from '../site/dist/courseplan.js';
import {ginkgo,shelfHit,poemIndex,shelfSpan,shelfCue} from '../site/dist/districts/ginkgo.js';
import {stationEdge,stationLamps} from '../site/dist/districts/songpastreet.js';
import {decode,segments,lineDistance,obstructed} from '../site/dist/districts/geography.js';
import {sectionStarts} from '../site/dist/districts/jamsilway.js';
import {streets} from '../site/dist/districts/busway.js';
import {wayStops} from '../site/dist/waystops.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=read('courses'),walk=id=>restoreRoute(data.courses,{from:9,id});
const whole=walk('hanwalkback'),joins=[],visits=[];
assert.equal(sectionStarts.length,6);
for(const [i,id] of ['postcardwalk','songpawalk','otterwalk'].entries()){
  const f=walk(id),b=walk(id+'back');
  assert.deepEqual(b.points,f.points.slice().reverse());
  assert.equal(restoreRoute(data.courses,{from:8,id}),null);
  assert(Math.abs(f.length-[527.77,857,2166.81][i])<.005);
  if(i)assert.deepEqual(joins.at(-1),f.points[0]);
  joins.push(...f.points.slice(i?1:0));
  visits.push(...wayStops(f).map(v=>v.pin.title));
  for(const r of [f,b]){
    const [x,z]=r.points[0];
    assert.deepEqual(onward(data,x,z).find(t=>t.id===r.id),r);
    assert(!onward(data,x+2,z).some(t=>t.id===r.id));
    assert.equal(sectionStarts.find(s=>s[0]===r.id)[1],r.grove.labels[0]+' → '+r.grove.labels[2])
  }
}
assert.deepEqual(joins,whole.points);
assert.deepEqual(visits,wayStops(whole).map(v=>v.pin.title));
assert.equal(visits.filter(s=>s===ginkgo.name).length,1);
assert.equal(walk('songpawalkbackback'),null);
assert.equal(restoreRoute([],{from:9,id:'postcardwalk'}),null);
assert.deepEqual(decode(read('17-8')).find(f=>f.kind==='r'&&f.id===196078).p.slice(-4),stationEdge);
const route=segments(walk('songpawalk').points);
assert(route.some(s=>lineDistance(...ginkgo.spot,s)<.001));
const south=decode(read('16-7')),lanes=south.filter(f=>f.kind==='r');
assert.equal(visits.filter(s=>s===windGarden.name).length,1);
assert(route.some(s=>lineDistance(...windGarden.spot,s)<.001));
assert(!obstructed(south,...windGarden.spot));
assert.equal(beds.length,13);
for(const {x,z,r} of beds){
  assert(!obstructed(south,x,z));
  for(const road of lanes)for(const segment of road.lines)assert(lineDistance(x,z,segment)>r+road.width/2+3);
  assert(route.every(s=>lineDistance(x,z,s)>r+3.9))
}
const roads=decode(read('17-7')).filter(f=>f.kind==='r'&&f.type===0);
for(let j=-37;j<=37;j++)for(let i=-7;i<=11;i++){
  const p=ginkgo.at(j/10,i/10+.01);
  assert(shelfHit(...p)&&obstructed([],...p)&&obstructed([],...p,true));
  assert(!roads.some(f=>f.lines.some(l=>lineDistance(...p,l)<f.width/2)))
}
for(const n of [null,NaN,{},3,-1,'0'])assert.equal(poemIndex(n),1);
for(let i=0;i<3;i++)assert.equal(poemIndex(i),i);
let samples=0;
for(const s of route){
  const n=Math.ceil(s.l*10);
  for(let i=0;i<=n;i++){
    const x=s.x+s.dx*i/n,z=s.z+s.dz*i/n;
    for(const u of [-.85,0,.85]){
      assert(!shelfHit(x+u*s.dz/s.l,z-u*s.dx/s.l));samples++
    }
  }
}
for(const id of ['songpawalk','songpawalkback','hanwalk','hanwalkback']){
  const r=walk(id),steps=r.points.map((_,i)=>i).filter(i=>shelfSpan(r,i));
  assert.equal(steps.length,2);
  const [a,b]=steps,mid=r.remaining[a]+12;
  assert.equal(shelfCue(r,a,mid),'12 m 앞 오른쪽 건너기');
  assert.equal(shelfCue(r,b,r.remaining[b]+4),'4 m 앞 왼쪽 보도');
  assert.equal(shelfCue(r,a,mid,{remaining:r.remaining[a]+2}),'');
  assert.equal(shelfSpan({...r,local:true},a),undefined)
}
const rails=[];
stationLamps(new Proxy({wall:(x,z)=>rails.push([x,z])},{get:(o,k)=>o[k]||(()=>{})}),()=>true);
assert.equal(rails.length,42);
for(const [x,z] of rails){
  assert(!route.some(s=>lineDistance(x,z,s)<1.4));
  assert(!streets.some(r=>r.spans.some(s=>lineDistance(x,z,s)<2.5)))
}
console.log('PASS 6 short walks, exact joins to 3,551.59 m route,',visits.length,'stops,',samples,'clear samples and',rails.length,'rail boxes')
