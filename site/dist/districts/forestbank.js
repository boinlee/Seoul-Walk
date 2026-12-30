import {spanLinks,sogangWalk,northEnd} from './sogang.js';
import {southDocks} from './cyclepath.js';
import {parkLinks,parkLink,yeouiPlace} from './yeouiwalk.js';
import {onInlet} from './inletwalk.js';
import {ttukPath,jayangPath} from './inlets-data.js';
import {trailLabel,butterfly} from './grovepath.js';
import {lake,parkWalk} from './forestpath.js';
import {riverPath} from './forestbank-data.js';
import {northLane,northDocks} from './northbank.js';
import {jamsilWalk,onSpan} from './jamsilway.js';

const west=northDocks[0],east=northDocks.at(-1);
export const forestBank=[lake,...riverPath,west.door];
const walks=[
  ...parkLinks,...spanLinks,
  ['grovebank',8,'서울숲호수','강변 보행교','성수 강변 대여소','서울숲 한강길'],
  ['ttukwalk',8,'뚝섬 나루 대여소','뚝섬로','건대입구역','뚝섬 나루길'],
  ['jaybank',8,'자양 둔치 대여소','자양 나들목','자양로','자양 둔치길'],
  ['dockstreet',9,'잠실대교 북단 대여소','자양강변길','자양로','자양 나들길'],
  ['dockbridge',9,'잠실대교 북단 대여소','수달 여울','잠실대교 남단','한강 마중길']
];
export const isDockWalk=id=>walks.some(([key])=>id===key||id===key+'back');
export const dockStarts=i=>walks.filter(row=>row[1]===i).flatMap(([key,,a,,b])=>
  [[key,a+' → '+b],[key+'back',b+' → '+a]]);

// The next segment on OSM 59359 intersects the existing Jamsil footway.
// Split at that crossing, leaving the saved indices of both old routes intact.
function crossing(points){
  const [x,z]=northLane.at(-1),dx=16681.2-x,dz=6881.3-z;
  for(let i=0;i<points.length-1;i++){
    const [a,b]=points[i],u=points[i+1][0]-a,v=points[i+1][1]-b;
    const det=dx*v-dz*u;
    if(!det)continue;
    const t=((a-x)*v-(b-z)*u)/det,s=((a-x)*dz-(b-z)*dx)/det;
    if(t>=0&&t<=1&&s>=0&&s<=1)return {i,point:[x+dx*t,z+dz*t]}
  }
}
export function dockWalk(courses,id,from){
  const back=id.endsWith('back'),key=back?id.slice(0,-4):id;
  const row=walks.find(([k,i])=>key===k&&from===i);
  if(!row)return null;
  if(spanLinks.includes(row))return sogangWalk(courses,row,back);
  if(from===6)return parkLink(courses,row,back);
  const [,,a,b,c,area]=row;
  let path=forestBank,mid=riverPath[46];
  if(key==='ttukwalk'){
    path=[northDocks[1].door,...ttukPath];mid=ttukPath[55]
  }else if(key==='jaybank'){
    path=[northDocks[2].door,...jayangPath];mid=jayangPath[32]
  }else if(from===9){
    const points=jamsilWalk(courses,'otterwalkback',9)?.points;
    const cut=points&&crossing(points);
    if(!cut)return null;
    const street=key==='dockstreet';
    const trail=street?points.slice(0,cut.i+1).reverse():points.slice(cut.i+1);
    path=[east.door,northLane.at(-1),cut.point,...trail];
    mid=street?trail.find(([x,z])=>x===16518.7&&z===6667.2):onSpan(54);
    if(!mid)return null
  }
  return parkWalk(path,[a,b,c],mid,from,key,area,back)
}

// Direct links face the kiosk from just beyond the lane. A finished ride
// stops on the apron. Both approaches lead straight to the same lane vertex.
export function atDock(x,z){
  if(x<4000)return southDocks.find(d=>Math.hypot(x-d.door[0],z-d.door[1])<1.66);
  return northDocks.find(d=>{
    const u=x-d.x,v=z-d.z,front=u*d.s+v*d.c;
    return Math.abs(u*d.c-v*d.s)<1.66&&front>2.14&&front<8.2
  })
}
export function placeAt(x,z){
  const dock=atDock(x,z);
  if(dock)return dock.name+' 대여소';
  if(x<4000)return Math.hypot(x-northEnd[0],z-northEnd[1])<1.66?'서강대교 북단':yeouiPlace(x,z);
  if(Math.hypot(x-lake[0],z-lake[1])<1.66)return '서울숲 호수 다리';
  if(Math.hypot(x-butterfly.spot[0],z-butterfly.spot[1])<butterfly.radius)return butterfly.name;
  return onInlet(x,z)?.name||trailLabel(x,z)
}
