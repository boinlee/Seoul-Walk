import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bankWalk,riverViews,bankStarts} from '../site/dist/districts/jungnang.js';
import {screenEdge,cinemaStart,posterNames,cinemaFront} from '../site/dist/districts/marquee.js';
import {shopWalls,frames,filmStand} from '../site/dist/districts/wangsimni.js';
import {cell,decode,slice,size,segments,obstructed,lineDistance,contains} from '../site/dist/districts/geography.js';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {wayStops} from '../site/dist/waystops.js';
import {forestPath} from '../site/dist/districts/forest-data.js';
const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const route=bankWalk(false),back=bankWalk(true);
assert.deepEqual(route.points.slice().reverse(),back.points);
assert.deepEqual(route.points.at(-1),forestPath[0]);
assert(route.length>1188&&route.length<1189);
const city=connect(courses,5,8),path=segments(city.points);
for(const r of [route,back]){
  assert.deepEqual(restoreRoute(courses,{id:r.id,from:8}),r);
  assert(!restoreRoute(courses,{id:r.id,from:5}));
  assert(bankStarts.some(([key])=>key===r.id));
  assert.deepEqual(r.grove.pins.at(-1),r.points.at(-1));
  assert.equal(r.from,r.to);
  for(const site of riverViews)assert(wayStops(r).some(s=>s.pin.title===site.name&&s.gap<.01))
}
assert(wayStops(city).some(s=>s.pin.title===filmStand.name));
for(const point of route.points.slice(11))assert(path.some(s=>lineDistance(...point,s)<.16));
const tiles=new Map(),cells=new Map();
function near(x,z){
  const id=Math.floor(x/size)+'-'+Math.floor(z/size);
  if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
  const a=Math.floor(x/cell)*cell,b=Math.floor(z/cell)*cell,key=a+'/'+b;
  if(!cells.has(key))cells.set(key,slice(tiles.get(id),a,b,cell));
  return cells.get(key)
}
let count=0,rail=0,water=0;
function free(x,z){
  assert(!obstructed(near(x,z),x,z),'blocked at '+x+','+z);count++
}
for(const s of segments(route.points)){
  const n=Math.ceil(s.l/.1);
  for(let i=0;i<=n;i++)free(s.x+i/n*s.dx,s.z+i/n*s.dz)
}
for(const [x,z] of [filmStand.spawn,filmStand.door,...riverViews.map(c=>c.spot)])free(x,z);
for(const {spot:[x,z],key} of riverViews){
  const f=near(x,z).find(f=>f.riverWalk===key);
  assert(f,key);
  for(const s of f.lines)for(let i=3;i<s.l-3;i+=.47){
    const a=s.x+i/s.l*s.dx,b=s.z+i/s.l*s.dz;
    if(!near(a,b).some(g=>g.kind==='a'&&contains(g,a,b)))continue;
    for(const side of [-1,1]){
      const pt=d=>[a-side*d*s.dz/s.l,b+side*d*s.dx/s.l];
      free(...pt(f.width/2-.39));
      const [u,v]=pt(f.width/2);
      assert(obstructed(near(u,v),u,v),'rail '+u+' '+v);rail++;
      const [c,d]=pt(f.width/2+.82);
      if(near(c,d).some(g=>g.kind==='a'&&contains(g,c,d))){
        assert(obstructed(near(c,d),c,d),'water '+c+' '+d);water++
      }
    }
  }
}
assert(water>700&&rail>700);
for(const {id,x,z,n} of [...shopWalls.map(r=>({...r,n:r.stock.length})),...frames.map(([id,x,z,n])=>({id,x,z,n}))]){
  const f=near(x,z).find(f=>f.kind==='b'&&f.id===id);
  const edge=f&&segments(f.p,true).find(s=>s.x===x&&s.z===z);
  assert(edge&&edge.l/n>4.55,'missing shop wall '+id+' '+x)
}
const [hall,x,z]=screenEdge;
const wall=segments(near(x,z).find(f=>f.kind==='b'&&f.id===hall).p,true).find(s=>s.x===x&&s.z===z);
assert(wall.l>28.7&&wall.l<28.9);
assert.equal(new Set(posterNames).size,3);
const [px,pz]=cinemaStart.slice(2);
const angle=Math.atan2(-wall.dz,wall.dx),sx=Math.sin(angle),cz=Math.cos(angle);
const booth=[x+wall.dx/2+cz*4.066+sx*.839,z+wall.dz/2-sx*4.066+cz*.839];
assert(Math.hypot(px-booth[0],pz-booth[1])<4.65);
const theatre={walls:[],stalls:[],wall(a,b,w,d){this.walls.push([a-w/2,b-d/2,a+w/2,b+d/2])},
  box(){},ball(){},rod(){},cyl(){},sign(){},pool(){},glow(){}};
cinemaFront(theatre,wall,angle,()=>true,[]);
assert.equal(theatre.stalls.length,1);
assert.deepEqual(theatre.restoreStart(...booth),[px,pz]);
assert.deepEqual(theatre.restoreStart(px,pz),[px,pz]);
for(let j=0;j<=20;j++)free(px+(booth[0]-px)*j/20,pz+(booth[1]-pz)*j/20);
const names=shopWalls.flatMap(s=>s.stock.map(t=>t.slice(1)));
assert.equal(names.length,102);assert.equal(new Set(names).size,names.length);
console.log('PASS',route.length.toFixed(2),'m',{count,rail,water,shops:names.length,frames:frames.reduce((sum,r)=>sum+r[3],0)})
