import {eastbound} from './euljiwalk.js';
// Directed carriageways, in metres east and south. Never use a pedestrian
// route for scenery vehicles. A route is shared by the road view and bus.
import {avenues} from './avenues.js';
import {unpack,segments,lineDistance} from './geography.js';
const {min,max,abs,floor,atan2,hypot}=Math;
const grid=new Map(),cell=128;
export const streets=avenues.map(([key,name,flat,offset],id)=>{
  const spans=segments(name==='을지로'?eastbound(unpack(flat)):unpack(flat));
  const last=spans.at(-1);
  const road={id,key,name,offset,spans,length:last.offset+last.l};
  for(const s of spans){
    const a=s.x+s.dx,b=s.z+s.dz;
    for(let i=floor((min(a,s.x)-123)/cell);i<=floor((max(a,s.x)+123)/cell);i++)
      for(let j=floor((min(b,s.z)-123)/cell);j<=floor((max(b,s.z)+123)/cell);j++){
        const k=i*128+j;
        if(!grid.has(k))grid.set(k,[]);
        grid.get(k).push({road,s})
      }
  }
  return road
});
export function closest(s,x,z){
  return s.offset+max(0,min(s.len,(x-s.x)*s.dx+(z-s.z)*s.dz))/s.l
}
export function roadPoint(road,d){
  const {spans}=road;
  let lo=0,hi=spans.length-1;
  while(lo<hi){
    const i=(lo+hi)>>1;
    if(spans[i].offset+spans[i].l<d)lo=i+1;else hi=i
  }
  const s=spans[lo],u=max(0,min(1,(d-s.offset)/s.l));
  return [s.x+u*s.dx,s.z+u*s.dz]
}
export function vehiclePose(road,d,offset=0,base=3.4){
  const [x,z]=roadPoint(road,d),[a,b]=roadPoint(road,d-base),[u,v]=roadPoint(road,d+base);
  const yaw=atan2(u-a,v-b);
  return {x:x-offset*Math.cos(yaw),z:z+offset*Math.sin(yaw),yaw}
}
// Vehicle-local axes, metres and seconds. Brake before a walker steps off
// the kerb. Sidewalk traffic parallel to the lane must not stop a whole road.
export function yieldSpeed(speed,along,side,forward,lateral,half){
  if(along<=0)return speed;
  const gap=abs(side)-2.35;
  let time=0;
  if(gap>0){
    const closing=side>0?-lateral:lateral;
    if(closing<.35||gap>closing*.89)return speed;
    time=gap/closing;
    // A vehicle that will have cleared the walker by then can continue.
    if(speed*time>along+forward*time+half+1.65)return speed
  }
  const clear=max(0,along+min(0,forward*time)-half-2.87);
  return min(speed,Math.sqrt(10*clear),clear*1.29)
}
export function visibleRoads(x,z,radius){
  const nearby=new Map();
  for(const {road,s} of grid.get(floor(x/cell)*128+floor(z/cell))||[]){
    const dist=lineDistance(x,z,s);
    if(dist>radius||dist>=(nearby.get(road)?.dist??Infinity))continue;
    nearby.set(road,{dist,d:closest(s,x,z)})
  }
  return nearby
}
// Existing OSM stop pins retain their two distinct directions. Spawns and
// exits are on the pavement before the pole, out of the moving lane.
const calls=[
  ['south','자양동',16321.7,6333.1,.82,'jaybus','자양동 노을버스'],
  ['south','전망쉼터',17221.6,7793.8,-2.59,'viewbus','잠실대교 전망쉼터'],
  ['south','잠실역',17576,8395.4,-2.62],
  ['north','잠실역',17542.5,8279.5,.54,'songpabus','잠실역 노을버스'],
  ['north','전망쉼터',17249.6,7776.3,.54,'vieweast','전망쉼터 동편'],
  ['north','자양동',16416.8,6423.8,.54]
];
export const callsAlongRiver=calls.map(([dir,name,x,z,yaw,key,label],i)=>{
  const road=streets.find(r=>r.key===dir);
  const closestSpan=road.spans.reduce((s,r)=>lineDistance(x,z,s)<lineDistance(x,z,r)?s:r);
  const at=m=>[x+m*Math.sin(yaw),z+m*Math.cos(yaw),yaw,.038];
  return {dir,road,name,x,z,d:closest(closestSpan,x,z),i,exit:at(3.32),start:key&&[key,label,...at(11)]}
});
export function boardAt(stop){
  if(stop.type===2)return;
  return callsAlongRiver.find(s=>s.start&&abs(stop.x-s.x)<.15&&abs(stop.z-s.z)<.15)
}
export const laterStops=from=>callsAlongRiver.filter(q=>q.dir===from.dir&&q.d>from.d);
export function clearStop(x,z){
  if(x<16298||x>17603||z<6311||z>8417)return false;
  return callsAlongRiver.some(s=>{
    const dx=x-s.x,dz=z-s.z,angle=s.exit[2],along=dx*Math.sin(angle)+dz*Math.cos(angle);
    return along> -3.6&&along<18&&abs(dx*Math.cos(angle)-dz*Math.sin(angle))<3.75
  })
}

// A clipped 128 m paving cell needs the same stripe phase as its neighbour.
// Select only ways whose centre and direction match a directed road.
export function divided(f){
  if(f.divided!==undefined)return f.divided;
  const {x,z,dx,dz,l}=f.lines.reduce((a,b)=>a.l>b.l?a:b);
  const u=x+dx/2,v=z+dz/2;
  return f.divided=(grid.get(floor(u/cell)*128+floor(v/cell))||[]).some(({s,road})=>
    !road.offset&&abs(dx*s.dx+dz*s.dz)>.95*l*s.l&&lineDistance(u,v,s)<.68)
}

// Segment vs. box in vehicle coordinates. At a crossing both the walker
// and the lens can be outside a bus while its side fills the whole screen.
export function hidesWalker(along,side,camAlong,camSide,half){
  const rear=half+.47,edge=1.53;
  if(Math.min(along,camAlong)>rear||Math.max(along,camAlong)<-rear||
     Math.min(side,camSide)>edge||Math.max(side,camSide)<-edge)return false;
  const dx=camAlong-along,dz=camSide-side;
  // The third separating axis is normal to the sight line.
  return Math.abs(dx*side-dz*along)<=rear*Math.abs(dz)+edge*Math.abs(dx)
}
