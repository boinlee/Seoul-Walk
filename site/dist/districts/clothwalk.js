import {marketTrail} from './bangsan-data.js';
import {parkWalk} from './forestpath.js';

// The market and trunk journeys share the same corner. One of the trunk
// pavement segments has an extra vertex. Anchor each end to the crossings.
const same=(p,q)=>p?.[0]===q[0]&&p[1]===q[1];
const silkRoad=marketTrail.slice(marketTrail.findIndex(p=>same(p,[9369.3,2581])));
export const clothCrossings=silkRoad.slice(7,19);
export const loomEnd=silkRoad[0],ddpEnd=silkRoad.at(-1);
const labels=['새벽 재봉실 앞','장충단로','동대문 DDP'];
export const clothStarts=[['clothwalk',labels[0]+' → '+labels[2]],['clothwalkback',labels[2]+' → '+labels[0]]];
export function clothWalk(back){
  return parkWalk(silkRoad,labels.slice(),silkRoad[9],5,'clothwalk','동대문 원단길',back)
}
const memory=new WeakMap();
function match(points){
  const corner=points.findIndex(p=>same(p,[9443.2,2597.9]));
  if(corner<0)return null;
  const dir=same(points[corner-1],loomEnd)?1:-1;
  const at=i=>points[corner+i*dir];
  const d=same(at(8),[9509.8,2641.9])?8:9;
  if(!same(at(-1),loomEnd)||!same(at(d-2),[9504.6,2632.2])||
     !same(at(d),[9509.8,2641.9])||!same(at(d+6),[9545.7,2651.3])||
     !same(at(d+9),[9556.3,2643.1])||!same(at(d+16),[9683.5,2704.4]))return null;
  const west=corner-dir,east=corner+dir*(d+(same(at(d+17),ddpEnd)?17:16));
  return {start:Math.min(west,east),end:Math.max(west,east),corner,dir,cross:corner+dir*d,d}
}
export function clothSpan(route,step){
  if(!route||!step)return;
  if(!memory.has(route))memory.set(route,match(route.points));
  const s=memory.get(route);
  if(s&&step>s.start&&step<=s.end)return s
}
export function clothCue(route,step,remaining){
  const s=clothSpan(route,step);
  if(!s)return '';
  const {dir,cross,corner}=s;
  const dist=i=>Math.max(1,Math.round(remaining-route.remaining[i]));
  const k=(step-cross)*dir;
  if(step===corner&&dir>0)return '오른쪽 원단길 · '+dist(step)+' m';
  if(step===corner+1&&dir>0)return '왼쪽 상점가 · '+dist(step)+' m';
  if(step===corner-1&&dir<0)return '오른쪽 재봉실 · '+dist(step)+' m';
  // The three zebra markings meet at two separate pedestrian islands.
  const ends=dir>0?[cross,cross+6,cross+9]:[cross-6,cross,cross+2];
  const i=ends.findIndex(n=>n>=step);
  if(i<0)return '';
  if(dir>0?k<=-2:k>=9)return dist(ends[0])<44?'장충단로 건널목 앞':'';
  return '횡단보도 '+(i+1)+'/3 · '+dist(ends[i])+' m'
}

const previous=[[9443.2,2597.9],[9433.6,2637.6],[9445.8,2640.2],[9462,2641.3],
  [9476.3,2642.4],[9489,2642.1],[9502.1,2639.1],[9506.5,2636.4],[9508.3,2639.2],[9509.8,2641.9]];
// Reproject only an old save actually on a retired segment. Preserve its
// segment progress in the user's direction of travel, even in a via route.
export function resumeCloth(route,saved){
  if(!saved||saved.clothVersion||saved.nearby||!route)return saved;
  const span=clothSpan(route,saved.step);
  if(!span)return saved;
  const {corner,dir,d}=span,k=(saved.step-corner)*dir;
  if(k<0||k>d||k-dir<0||k-dir>d)return saved;
  const old=d===8?previous.filter((_,i)=>i!==8):previous;
  const [a,b]=old[k-dir],dx=old[k][0]-a,dz=old[k][1]-b;
  const t=Math.min(1,Math.max(0,((saved.x-a)*dx+(saved.z-b)*dz)/(dx*dx+dz*dz)));
  if(Math.hypot(saved.x-a-t*dx,saved.z-b-t*dz)>1.45)return saved;
  const [u,v]=route.points[saved.step-1],[w,h]=route.points[saved.step];
  return {...saved,x:u+t*(w-u),z:v+t*(h-v),yaw:Math.atan2(u-w,v-h),clothVersion:1}
}
