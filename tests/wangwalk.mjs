import {wayStops} from '../site/dist/waystops.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
import {crossings,clockEnd,exitEnd,plazaSpan,crossingCue,resumePlaza} from '../site/dist/districts/wangwalk.js';
import {indexTransit} from '../site/dist/districts/transit.js';
import {segments,lineDistance} from '../site/dist/districts/geography.js';
const file=n=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+n+'.json',import.meta.url)));
const data=file('courses'),{courses}=data;
const nearby=indexTransit(file('transit'))(11910,3130,160);
for(const [n,points] of crossings.entries()){
  const match=nearby.find(f=>f.parts&&points.every(p=>f.parts.some(s=>lineDistance(...p,s)<.24)));
  assert(match);assert.equal(match.signal,+(n===1||n===2));
  // Check both directions. A short cut to an intermediate OSM junction
  // must fail even when all its own points remain on the crosswalk.
  const parts=segments(points);
  assert(match.path.every(p=>parts.some(s=>lineDistance(...p,s)<.24)))
}
const station=nearby.find(f=>f.type===2&&f.name==='8');
assert.equal(station.station,'왕십리역');
assert(Math.hypot(station.x-exitEnd[0],station.z-exitEnd[1])<7);
const walk=restoreRoute(courses,{from:5,id:'wangwalk'});
assert.equal(Math.round(walk.length),104);
assert.deepEqual(walk.points,[clockEnd,...crossings.flat(),exitEnd]);
assert.deepEqual(onward(data,...exitEnd).map(r=>r.id),['wangwalkback','foxeight','haengwalk']);
assert.deepEqual(onward(data,...clockEnd).map(r=>r.id),['wangwalk','globewalkback','foxwalk']);
assert.equal(restoreRoute(courses,{from:8,id:'wangwalk'}),null);
assert.equal(restoreRoute([],{from:5,id:'wangwalk'}),null);
const legacy=[[11956.9,3162.8],[11942.6,3165],[11953.7,3177.2],[11948,3188.7],
  [11964.3,3198.4],[11988.1,3205.7],[12006.2,3204.7],[11995.8,3214.2],[12001.9,3214.4]];
let checked=0;
for(const back of [false,true]){
  const via=(a,b)=>back?connect(courses,b,a):connect(courses,a,b);
  const local=id=>restoreRoute(courses,{from:5,id:back?id+'back':id});
  for(const r of [via(5,8),via(7,9),local('platform'),local('wangwalk')]){
    const start=r.points.findIndex(p=>p[0]===(back?exitEnd:clockEnd)[0]&&p[1]===(back?exitEnd:clockEnd)[1]);
    assert(start>=0);
    const messages=[];
    for(let i=1;i<r.points.length;i++){
      const span=plazaSpan(r,i);
      if(i<=start||i>start+11){assert.equal(span,null);continue}
      assert.equal(span.start,start);assert.equal(span.back,back);
      messages.push(crossingCue(r,i,r.remaining[i-1]))
    }
    const cues=messages.map(s=>s.match(/^횡단보도 (\d)\/4/)?.[1]).filter(Boolean);
    assert.deepEqual([...new Set(cues)],['1','2','3','4']);
    assert.equal(messages.filter(s=>s.includes('보행섬')).length,3);
    if(r.id.startsWith('wangwalk'))continue;
    const prev=back?[...legacy].reverse():legacy;
    for(const [i,[a,b]] of prev.slice(1).entries()){
      const [u,v]=prev[i],step=start+i+(back?2:3);
      const saved={from:r.from,id:r.id,x:(u+a)/2,z:(b+v)/2,step,visitedStops:['왕십리 시계탑']};
      const next=resumePlaza(r,saved);
      assert.notEqual(saved,next);
      assert.deepEqual([next.x,next.z],r.points[next.step-1]);
      assert(crossings.some(q=>[q[0],q.at(-1)].some(([x,z])=>x===next.x&&z===next.z)));
      assert.deepEqual(next.visitedStops,saved.visitedStops);
      assert.equal(resumePlaza(r,next),next);
      for(const extra of [{nearby:{title:'잠시 들르기'}},{plazaVersion:1},{x:12090},{step:start}]){
        const old={...saved,...extra};assert.equal(resumePlaza(r,old),old)
      }
      checked++
    }
  }
}
console.log('PASS 4 complete mapped crossings, 3 islands, 8 routes,',checked,'legacy resumes');

// A walker can leave the plaza for the university, then walk all the
// way back. Keep both ends on the existing Sindang–Haengdang course.
const workshops=restoreRoute(courses,{from:5,id:'haengwalk'});
const trunk=restoreRoute(courses,{from:5,id:'platform'});
assert.equal(Math.round(workshops.length),1163);
assert.equal(workshops.points.length,50);
assert.deepEqual(wayStops(workshops).map(s=>s.pin.title),['행당 별빛 재봉소','종이별 작업실','마조로 종이극장','행당동 필름 골목']);
assert.deepEqual(workshops.points,trunk.points.slice(trunk.points.findIndex(([x,z])=>x===exitEnd[0]&&z===exitEnd[1])));
assert.deepEqual(restoreRoute(courses,{from:5,id:'haengwalkback'}).points,workshops.points.slice().reverse());
assert.deepEqual(workshops.points.at(-1),restoreRoute(courses,{from:5,id:'campuswalk'}).points[0]);
assert.deepEqual(onward(data,...workshops.points.at(-1)).map(q=>q.id),['platformback','campuswalk','haengwalkback','campusbank']);
assert.equal(restoreRoute(courses,{from:8,id:'haengwalk'}),null);
console.log('PASS 1163 m exit 8 to Haengdang, 50 original points and onward options');
