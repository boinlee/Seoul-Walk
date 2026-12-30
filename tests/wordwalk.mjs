import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restoreRoute,connect,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {segments,slice,lineDistance,obstructed,contains,decode} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {wordViews,onWordStage,neatWord} from '../site/dist/districts/wordwalk.js';
import {fairRows,fairExit,fairSight,foundWords,bookStops,wordCart} from '../site/dist/districts/wordmarket.js';

const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=load('courses'),{courses}=data;
const trip=(from,id)=>restoreRoute(courses,{id,from});
const walk=trip(1,'wordwalk'),back=trip(1,'wordwalkback'),east=trip(2,'lanterns');
assert.equal(trip(2,'wordwalk'),null);
assert.equal(restoreRoute([],{from:1,id:'wordwalk'}),null);
assert.deepEqual(walk.points,back.points.slice().reverse());
assert.deepEqual(walk.points.concat(east.points.slice(1)),connect(courses,1,2).points);
assert(Math.abs(walk.length-734.115)<.001);
const stops=['해치 책마당','시 한 수','자음 그릇','낱말 서림','청계광장 달빛배'];
assert.deepEqual(wayStops(walk).map(v=>v.pin.title),stops);
assert.deepEqual(wayStops(back).map(v=>v.pin.title),stops.slice().reverse());

// The local alternatives must meet exactly, even where district ownership changes.
const chain=[[7,'wausan'],[7,'sinchon'],[7,'hillwalk'],[1,'saemunan'],[1,'wordwalk'],[2,'lanterns'],
  [2,'2-5'],[5,'bangsan'],[5,'ribbonwalk'],[5,'platform'],[5,'campuswalk'],[8,'airmail'],[8,'yeonmu'],[8,'ilgam'],[9,'hanwalk']];
let previous,length=0;
for(const [from,id] of chain){
  const leg=trip(from,id),reverse=id==='2-5'?trip(5,id):trip(from,id+'back');
  if(previous)assert.deepEqual(leg.points[0],previous);
  assert.deepEqual(reverse.points,leg.points.slice().reverse(),id);
  for(const r of [leg,reverse])assert(onward(data,...r.points[0]).some(v=>v.id===r.id&&v.from===r.from),r.id);
  previous=leg.points.at(-1);length+=leg.length
}
const scenery=['6-1','6-2'].flatMap(id=>[...decode(load(id)),...marketLayer(id)]);
function dry(x,z){
  const area=slice(scenery,x-8,z-8,16);
  assert(!area.some(f=>f.kind==='b'&&contains(f,x,z)),[x,z].join());
  assert(!area.some(f=>f.kind==='r'&&f.lines.some(r=>lineDistance(x,z,r)<f.width/2)),[x,z].join())
}
for(const scene of wordViews){
  assert.equal(onWordStage(...scene.target),scene);assert(!onWordStage(...scene.spot));
  assert(obstructed(scenery,...scene.target));assert(!obstructed(scenery,...scene.spot));
  for(const u of [-4.48,0,4.48])for(const v of [-2.27,0,2.27])dry(...scene.at(u,v))
}
for(const f of fairRows){
  if(f.index===3||f.index===5)for(const yaw of [-.54,0,.54])assert(fairSight(...f.at(7.64*Math.sin(yaw),7.64*Math.cos(yaw))));
  const exit=fairExit(f.x,f.z);assert.deepEqual(exit,f.at(0,3.61));
  assert(!obstructed(scenery,...exit));assert.deepEqual(fairExit(...exit),exit);
  for(const u of [-2.43,0,2.43])for(const v of [-1.27,0,1.27])dry(...f.at(u,v))
}
let samples=0;
for(const s of segments(walk.points)){
  const area=slice(scenery,Math.min(s.x,s.x+s.dx)-1,Math.min(s.z,s.z+s.dz)-1,s.l+2),n=Math.ceil(s.l/.1);
  for(let j=0;j<=n;j++){
    const x=s.x+s.dx*j/n,z=s.z+s.dz*j/n;
    assert(!obstructed(area,x,z));assert.deepEqual(fairExit(x,z),[x,z]);samples++
  }
}
const carts=[wordCart(6836.85,2093.25,2),wordCart(6835.42,2118.32,3),wordCart(6845.07,2254.59,3)];
const goods=[...fairRows.map(f=>f.goods),...carts].flatMap(g=>g.dialog.slice(3).map(pair=>pair[0]));
assert.equal(new Set(goods).size,20);
assert.deepEqual(foundWords(goods),bookStops.flatMap(s=>s.words));
assert.deepEqual(foundWords(['미음 접시','윤슬 낱말책']),['마음','윤슬']);
for(const value of [null,[],22,'*<>&'])assert.equal(neatWord(value),'');
assert.equal(neatWord(' 노을  산책! '),'노을 산책');assert.equal(neatWord('한글AB12345'),'한글AB12');
console.log('PASS',samples,'path samples, 20 gifts, 5 stops,',chain.length,'linked legs both ways,',length.toFixed(1),'m');
