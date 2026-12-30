import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decode,slice,obstructed,lineDistance} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {visibleRoads} from '../site/dist/districts/busway.js';
import {cartExit} from '../site/dist/districts/sunsetmarket.js';
import {indexWalks,clearStretch,pace,passingRoom,passStep} from '../site/dist/districts/pavementwalk.js';
import {locals,corners} from '../site/dist/districts/neighborbook.js';

const read=name=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+name+'.json',import.meta.url)));
const {rows,attribution}=read('promenades'),find=indexWalks(rows),tiles=new Map(),areas=corners.map(()=>0);
assert.match(attribution,/OpenStreetMap.*ODbL/);
assert.equal(new Set(locals.map(p=>p[0])).size,8);
assert.equal(areas.length,10);
assert(rows.length>3000);
let samples=0;
for(const [i,[x,z,u,v,area]] of rows.entries()){
  const a=(x+u/2)/10,b=(z+v/2)/10;
  const q=find(a,b,1);
  assert.equal(q.length,1);
  const {s}=q[0];
  assert.equal(s.i,i);assert.equal(s.area,area);areas[area]++;
  assert(s.length>=5&&s.length<=18.2);
  assert.equal(clearStretch(s,()=>true),null);
  const span=clearStretch(s,()=>false);
  assert(Math.abs(s.length-span.length-.38)<1e-6);
  for(let t=0;t<38;t+=.181){
    const f=pace(span,t);
    assert(lineDistance(f.x,f.z,{...span,len:span.length**2})<1e-6);
    assert(f.strength>=0&&f.strength<=1&&Number.isFinite(f.yaw))
  }
  // Check the shipped, rounded coordinates against all features, including
  // adjacent tiles, across the full stretch before runtime shortening.
  const fs=[];
  for(let m=(a-14)>>10;m<=(a+14)>>10;m++)for(let n=(b-14)>>10;n<=(b+14)>>10;n++){
    const id=m+'-'+n;
    if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
    fs.push(...slice(tiles.get(id),a-14,b-14,28))
  }
  const roads=fs.filter(f=>f.kind==='r'&&(f.type===0||f.type===3));
  for(let j=0;j<=100;j++){
    const px=s.x+s.dx*j/100,pz=s.z+s.dz*j/100;
    assert(!obstructed(fs,px,pz),'wall or water '+i+' at '+px+','+pz);
    assert(roads.every(f=>f.lines.every(l=>lineDistance(px,pz,l)>=f.width*.5+.27)));
    assert.equal(visibleRoads(px,pz,3.55).size,0);
    assert.equal(cartExit(px,pz)[0],px);
    samples++
  }
}
assert(areas.every(n=>n>0));
const half=clearStretch({x:0,z:0,dx:14,dz:0,length:14},x=>x>4&&x<4.4);
assert(half.x>4.4&&half.length>8&&half.x+half.length<14);
console.log('PASS',samples,'points on',rows.length,'walks in',areas.join('/'));

// A clear pavement, a kerb along one shoulder, no lateral space, a pause
// and a reversal halfway home. Simulate at the upper and lower frame rates.
for(const wet of [true,false])for(const speed of [4.28,11.2])for(const hz of [15,60]){
  const dt=1/hz,walker={x:0,z:0},p={x:0,z:Math.max(2.83,.43*speed+.438)-.018};
  const step=passingRoom(p,walker,0,speed,wet,(x,z)=>x<.06);
  assert(step&&step.dx<0);assert.equal(step.dz,0);
  let q,prev=p,closest=Infinity;
  for(let n=0;n<5*hz;n++){
    q=passStep(step,walker,dt);closest=Math.min(closest,Math.hypot(q.x-walker.x,q.z-walker.z));
    assert(Math.hypot(q.x-prev.x,q.z-prev.z)<=dt*5.671);
    assert(q.x<=0&&q.x>=step.dx);prev=q;walker.z+=speed*dt;
    if(q.done)break
  }
  assert(closest>=(wet?1.42:1.12));assert(q.done);assert.equal(q.x,p.x);assert.equal(q.z,p.z)
}
const self={x:0,z:0},ahead={x:0,z:1.8},clear=()=>true;
assert(!passingRoom(ahead,self,0,4,false,()=>false));
assert(!passingRoom(ahead,self,0,-4,false,clear));
assert(!passingRoom(ahead,self,0,0,false,clear));
assert(!passingRoom(ahead,self,0,50,false,clear));
const curb=passingRoom(ahead,self,0,4,false,x=>Math.abs(x)<.613);
assert(curb.distance>0&&curb.distance<.613);
let side=passStep(curb,self,1);assert(!side.walking&&!side.done);
const returning=passStep(curb,{x:0,z:7.3},.07);
side=passStep(curb,self,.04);
assert(side.x>returning.x&&side.x<=curb.dx);
const junction=[[12709.5,3997.9],[12725.2,3996.8],[12731.2,3991.8]];
const across={x:12726.68,z:3995.46},coming={x:12722.91,z:3996.96};
assert(!passingRoom(across,coming,11.15,-.78,false,clear));
const turn=passingRoom(across,coming,11.15,-.78,false,clear,junction,1);
assert(turn);
const cross=passStep(turn,coming,.4);
assert(Math.hypot(cross.x-across.x,cross.z-across.z)>1);
assert(!passingRoom(across,coming,11.15,-.78,false,clear,junction.slice(0,2),1));
console.log('PASS clear, wet, curb, stopped, reverse, bend and return-to-path checks')
