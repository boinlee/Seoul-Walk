import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {bankTrail} from '../site/dist/districts/jungnang-data.js';
import {bankStarts,birdStarts,campusBank,paperBird,reedCue,riverViews,wishes,wishOf} from '../site/dist/districts/jungnang.js';
import {decode,obstructed,segments,lineDistance,slice} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';

const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=load('courses'),route=(id,from=5)=>restoreRoute(data.courses,{from,id});
const campus=route('campuswalk'),walk=route('campusbank'),short=route('reedwalk',8);
assert.equal(route('campusbank',8),null);
assert.equal(route('reedwalk',5),null);
assert.equal(campusBank(null,false),null);
assert.equal(campusBank({...campus,points:campus.points.slice(1,-1)},false),null);
assert.deepEqual(short.points,bankTrail.slice(0,12).reverse());
assert.deepEqual(walk.points,[...campus.points.slice(0,-1),...bankTrail.slice(0,10).reverse()]);
assert(Math.abs(walk.length-896.978)<.001);
assert(Math.abs(short.length-376.053)<.001);
assert.equal(walk.points.filter(q=>q[0]===12725.2&&q[1]===3996.8).length,1);
assert(!walk.points.some(q=>q[0]===12709.5&&q[1]===3997.9));
for(const w of [short,walk]){
  const reverse=route(w.id+'back',w.from);
  assert.deepEqual(reverse.points,w.points.slice().reverse());
  assert.deepEqual(reverse.grove.labels,w.grove.labels.slice().reverse());
  assert(Math.abs(w.length-reverse.length)<1e-7);
  for(const trip of [w,reverse]){
    const options=onward(data,...trip.points[0]).filter(q=>q.id===trip.id);
    assert.equal(options.length,1);assert.deepEqual(options[0],trip);
    assert([...bankStarts,...birdStarts].some(([id])=>id===trip.id));
    const stops=wayStops(trip).filter(s=>[paperBird.name,riverViews[0].name].includes(s.pin.title));
    assert.deepEqual(stops.map(s=>s.pin.title),trip===w?[paperBird.name,riverViews[0].name]:[riverViews[0].name,paperBird.name]);
    assert(stops.every(s=>s.gap<.001));
    const hints=trip.points.map((_,i)=>reedCue(trip,i,trip.remaining[i]+4));
    assert.equal(hints.filter(h=>h==='살곶이길 횡단보도 · 4 m').length,1);
    assert.equal(hints.filter(h=>h.startsWith('자전거길 합류')).length,1)
  }
}
assert.equal(campus.points.filter((_,i)=>reedCue(campus,i,campus.remaining[i])).length,0);
assert.equal(wishOf(102),wishes[0]);assert.equal(wishOf('1'),wishes[0]);
for(const [i,w] of wishes.entries())assert.equal(wishOf(i),w);

const features=['12-3','12-4'].flatMap(id=>[...decode(load(id)),...marketLayer(id)]);
const [x,z]=paperBird.target;
for(const f of slice(features,x-6,z-6,12)){
  if(f.kind==='r')for(const s of f.lines)assert(lineDistance(x,z,s)>f.width/2+4.35,'lawn clearance '+f.id)
}
let checks=0;
for(const s of segments(walk.points)){
  const local=slice(features,Math.min(s.x,s.x+s.dx)-5,Math.min(s.z,s.z+s.dz)-5,s.l+10);
  const steps=Math.ceil(s.l/.1);
  for(let i=0;i<=steps;i++){
    const a=s.x+i/steps*s.dx,b=s.z+i/steps*s.dz;
    assert(!obstructed(local,a,b),'blocked at '+a+','+b);
    assert(Math.abs(x-a)>3.1||Math.abs(z-b)>3.1);checks++
  }
}
console.log('PASS',checks,'footway samples, two waypoints, two crossings, four directions, three wishes');
