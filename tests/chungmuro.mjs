import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {chung,chungSpan,arcadeCue,resumeChung,alleyTheatre,theatreHit} from '../site/dist/districts/euljiwalk.js';
import {visibleRoads,vehiclePose} from '../site/dist/districts/busway.js';
import {segments,decode,slice,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {indexTransit} from '../site/dist/districts/transit.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
const read=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const {courses}=read('courses');
const tile=['7-2','8-2'].flatMap(k=>[...decode(read(k)),...marketLayer(k)]);
const nearby=slice(tile,8115,2550,160),parts=segments(chung);
const old=[[8122.2,2565.1],[8127.8,2620.2],[8182.6,2616.2],[8184.8,2634.5],[8187.3,2667.8],[8214.6,2666]];
const crossing=chung.slice(2,4),data=read('transit');
assert(!indexTransit(data)(8185,2606,32).some(q=>q.authored));
const game=indexTransit(data,[{path:crossing,signal:1}]);
for(const p of crossing)assert(game(...p,0).some(q=>q.authored&&q.path===crossing));
assert(theatreHit(...alleyTheatre.target));assert(!theatreHit(...alleyTheatre.spot));
assert(!obstructed(nearby,...alleyTheatre.at(...alleyTheatre.pose)));
assert(!obstructed(nearby,8190.3,2604.65));
assert(theatreHit(8203.93,2599.5));assert(!theatreHit(8202.5,2600.7));
let probes=0,migrations=0,passes=0,journeys=0,minimum=Infinity;
for(const s of parts){
  const n=Math.ceil(s.l/.07);
  for(let j=0;j<=n;j++)for(const d of [-.8,0,.8]){
    const x=s.x+j*s.dx/n+d*s.dz/s.l,z=s.z+j*s.dz/n-d*s.dx/s.l;
    assert(!obstructed(nearby,x,z));probes++
  }
}
// Track both bus and car wheelbases across the three directed road axes.
// Only the zebra crossing is intended to meet the road.
const roads=visibleRoads(8183,2618,30);
assert.equal(roads.size,3);
for(const [road,{d}] of roads)for(const base of [1.37,4.22])for(let j=-130;j<=130;j+=.15){
  const {x,z}=vehiclePose(road,d+j,road.offset??(road.key?-1.18:.36),base);
  for(const i of [0,1,3,4])minimum=Math.min(minimum,lineDistance(x,z,parts[i]))
}
assert(minimum>4.2);
function check(route){
  const occurrences=[];
  // Count independently of the matching function, including both sides of
  // the U-turn at Euljiro on routes between Namsan and Seongsu.
  for(const [i,[x,z]] of route.points.entries())if(x===8189.7&&z===2608.8)occurrences.push(i);
  if(!occurrences.length)return;
  assert.equal(wayStops(route).filter(s=>s.pin.title===alleyTheatre.name).length,1);
  journeys++;
  for(const i of occurrences){
    const s=chungSpan(route,i);assert(s);passes++;
    assert.equal(s.dir,route.points[i-1][0]===8126.9?1:-1);
    const cross=s.a+(s.dir>0?3:-2);
    assert.equal(arcadeCue(route,cross,route.remaining[cross]+8),'충무로 횡단보도 · 8 m');
    assert.equal(arcadeCue(route,cross-1,route.remaining[cross-1]+9),'횡단보도까지 9 m');
    for(let step=s.start+1;step<=s.end;step++)for(const t of [.05,.48,.89]){
      const j=(step-s.a)*s.dir;
      const at=pts=>pts[j-s.dir].map((v,k)=>v+(pts[j][k]-v)*t);
      const [x,z]=at(old),[u,v]=at(chung);
      const save={id:route.id,x,z,step,visitedStops:['을지로 빛마당']};
      const now=resumeChung(route,save);
      assert.equal(now.chungVersion,1);assert.equal(now.step,step);
      assert(Math.hypot(now.x-u,now.z-v)<1e-6);assert(!obstructed(nearby,now.x,now.z));
      assert.deepEqual(now.visitedStops,save.visitedStops);assert.equal(resumeChung(route,now),now);
      for(const extra of [{nearby:{title:'극장'}},{x:8270},{chungVersion:1}]){
        const q={...save,...extra};assert.equal(resumeChung(route,q),q)
      }
      migrations++
    }
  }
}
for(let a=0;a<10;a++)for(let b=0;b<10;b++)if(a!==b)check(connect(courses,a,b));
for(const id of ['bangsan','bangsanback'])check(restoreRoute(courses,{from:5,id}));
assert.equal(journeys,46);assert.equal(passes,54);
console.log('PASS',journeys,'journeys,',passes,'passes,',migrations,'old saves,',probes,'probes, minimum centre gap',minimum.toFixed(2),'m');
