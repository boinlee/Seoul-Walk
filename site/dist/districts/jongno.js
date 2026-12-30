import {jongWest,jongEast,supyo} from './jongno-data.js';
import {span,onNewEdge} from './walksection.js';
export const west=jongWest[1],east=jongEast[1],bank=supyo[1];
const areas=[jongWest,jongEast,supyo].map(([old,path])=>({old,path,section:span(path)}));
export function jongSpan(route,step){
  for(const a of areas){
    const s=a.section(route,step);
    if(s)return s
  }
}
export function resumeJong(route,saved){
  if(!saved||saved.jongVersion||saved.nearby)return saved;
  for(const {old,path,section} of areas){
    const s=section(route,saved.step);
    if(s)return onNewEdge(saved,s,old,path,'jongVersion')
  }
  return saved
}
export function jongCue(route,step,left){
  const s=jongSpan(route,step);if(!s)return '';
  const p=route.points[s.a],j=(step-s.a)*s.dir,leg=j-(s.dir>0?1:0);
  const d=Math.max(1,Math.round(left-route.remaining[step]));
  if(p[0]===bank[0][0]){
    if(leg===3)return '수표교 · '+d+' m';
    if(leg===5&&d<=34)return s.dir>0?'청계천로 건널목까지 '+d+' m':'수표교까지 '+d+' m';
    if(leg===6&&s.dir<0&&d<=25)return '수표교 쪽으로 좌회전';
    return ''
  }
  const westbound=p[0]===west[0][0],cross=westbound?4:2;
  if(leg===cross)return '종로 횡단보도 · '+d+' m';
  if(westbound&&leg===6)return '삼일대로 건너기 · '+d+' m';
  if(leg===cross-s.dir&&d<28)return '종로 횡단보도까지 '+d+' m';
  return ''
}
// The packed overlay has the full west crossing. The east footway runs
// only between lane axes. The additional paint connects it to the kerbs.
export const jongCrossings=[west.slice(4,6),west.slice(6,8),east.slice(2,4),
  [bank[3],[7964,2407.6]],[bank[6],[8032.4,2438.4]]];
const edges=[west,east,bank].flatMap(path=>path.slice(1).map(([a,b],i)=>{
  const [x,z]=path[i],dx=a-x,dz=b-z;
  return {x,z,dx,dz,l:dx*dx+dz*dz}
}));
export function jongSpace(x,z){
  if(x<7673||x>8037||z<2140||z>2525||z>2239&&z<2374)return false;
  return atChime(x,z,2.915)||edges.some(q=>{
    const u=x-q.x,v=z-q.z,t=Math.max(0,Math.min(1,(u*q.dx+v*q.dz)/q.l));
    return (u-q.dx*t)**2+(v-q.dz*t)**2<5.76
  })
}

// Land-side posts are outside the walking line and the 10th stair exit.
export const chimes=[7975.8,7992.6,8009.4,8026.2].map(x=>[x,2432.3-(x-7968.4)*4/64.9-2.96]);
export function atChime(x,z,r=.402){
  return x>7971&&x<8031&&z>2420&&z<2438&&chimes.some(([u,v])=>(x-u)**2+(z-v)**2<r*r)
}

// Look west down the line of fish with the stream on the right.
const anchor=chimes[1],target=[anchor[0],anchor[1]+2.86];
const angle=Math.atan2(64.9,-4),c=Math.cos(angle),s=Math.sin(angle);
const at=(u,v)=>[target[0]+u*c+v*s,target[1]-u*s+v*c];
export const fishView={
  name:'수표교 물고기등',spot:at(0,5.44),target,at,angle,radius:6,pose:[.07,2.76],
  view:'열두 마리의 저녁 산책',button:'물고기등 사진 찍기',start:['supyo','수표교 물고기등',...at(0,5.44),angle,-.07]
};
