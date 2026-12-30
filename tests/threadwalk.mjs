// The new path is an exact prefix of the existing guided walk except for
// the last point, which cuts the original segment in front of the pop-up book.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {decode,segments,obstructed,lineDistance,slice} from '../site/dist/districts/geography.js';
import {threadWalk,threadStops,threadCount,threadPortrait} from '../site/dist/districts/threadwalk.js';
import {hillScenes} from '../site/dist/districts/hillpath.js';
import {mountThread} from '../site/dist/districts/threadart.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const restore=(id,from=7)=>restoreRoute(courses,{from,id});
const a=restore('threadwalk'),b=restore('threadwalkback'),long=restore('hillwalk');
assert.equal(restore('threadwalk',1),null);assert.equal(restoreRoute([],{from:7,id:'threadwalk'}),null);
assert.deepEqual(a.points.slice().reverse(),b.points);
assert.deepEqual(a.points.slice(0,-1),long.points.slice(0,a.points.length-1));
const path=segments(a.points);
assert(lineDistance(...a.points.at(-1),segments(long.points)[path.length-1])<.001);
assert(Math.abs(a.length-883.527)<.001);
assert(Math.hypot(...a.points.at(-1).map((v,i)=>v-hillScenes[0].spot[i]))<.01);
for(const route of [a,b]){
  const names=wayStops(route).map(s=>s.pin.title);
  assert.deepEqual(names.filter(n=>threadStops.includes(n)),route===a?threadStops:threadStops.slice().reverse());
  assert(names.includes('배꽃 리본 가게'))
}
const map=new Map();
for(const id of ['3-3','4-3','4-2'])for(const f of [...decode(read(id)),...marketLayer(id)])map.set(f.kind+f.id,f);
const all=[...map.values()],signs=[];
const kit=new Proxy({sign:(name,x,y,z,w,h,angle)=>signs.push({name,x,y,z,w,h,angle})},{get:(k,p)=>k[p]||(()=>{})});
for(const f of all)if(f.booth?.ahyeon)mountThread(kit,f);
assert.deepEqual(signs.map(s=>s.name),threadStops);
const visited={landmarkPhotos:[]};let samples=0;
for(const e of threadWalk){
  const [x,z]=e.target,rows=slice(all,x-19,z-19,38);
  assert(Math.min(...path.map(s=>lineDistance(...e.spot,s)))<.01);
  const sign=signs.find(s=>s.name===e.name);
  assert(Math.hypot(x-sign.x,z-sign.z)<.07);assert.equal(sign.angle,e.angle);
  assert(!obstructed(rows,...e.spot));
  const space={},pos={x:e.spot[0],z:e.spot[1]},model={rotation:{y:1},userData:{portraitPose(){}},
    position:{set(u,y,v){assert(!obstructed(rows,u,v))},copy(p){assert.deepEqual(p,pos)}}};
  let yaw=.6,pitch=.32;
  const context={state:{},hero:()=>model,pos,yaw:()=>yaw,pitch:()=>pitch,setLook:(a,b)=>{yaw=a;pitch=b},photo:()=>{}};
  threadPortrait(context,space,e,()=>{});
  for(const aspect of [390/844,844/390,16/9])for(let j=-8;j<=8;j++){
    yaw=e.angle+j*.04;
    const camera={aspect,position:{set(u,y,v){
      for(let i=0;i<=50;i++){
        assert(!obstructed(rows,x+(u-x)*i/50,z+(v-z)*i/50,true),e.name);
        samples++
      }
    }},lookAt(){},updateProjectionMatrix(){},updateMatrixWorld(){}};
    assert(space.lens(camera));assert(camera.fov>30&&camera.fov<105)
  }
  space.photoClosed();assert.equal(space.lens,null);assert.equal(yaw,.6);assert.equal(pitch,.32);
  visited.landmarkPhotos.push(e.name,e.name);assert.equal(threadCount(visited),e.part+1)
}
console.log('PASS · 883.53 m in either direction, four matched walls,',samples,'clear camera samples, pose restore and stamp deduplication')
