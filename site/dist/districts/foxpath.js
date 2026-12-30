// © OpenStreetMap contributors. The paths to the installation use the
// crossing in way 8322 and the south edge of footway 8308 in tile 11-3.
import {crossings,clockEnd,exitEnd} from './wangwalk.js';
import {parkWalk} from './forestpath.js';

export const foxGate=[12007.7,3186.6],spur=[[11988.8,3185.3],[11994.2,3179.2],[11999.8,3183.4],foxGate];
const plaza='왕십리 별빛정원';
export const fox={
  key:'starfox',name:plaza,short:'별빛정원',view:'초승달에 앉은 별여우',button:'별여우와 사진 찍기',
  spot:foxGate,target:[12011.2,3169.2],angle:-.464,pitch:-.194,radius:6.76,maxGap:21,depth:6.23,span:8.2
};
fox.c=Math.cos(fox.angle);fox.s=Math.sin(fox.angle);
export const foxStart=[fox.key,fox.name,...foxGate,Math.atan2(foxGate[0]-fox.target[0],foxGate[1]-fox.target[1]),fox.pitch];
const entries=[
  ['foxwalk','왕십리 시계탑',[clockEnd,...crossings[0],...crossings[1],...spur]],
  ['foxeight','왕십리역 8번 출구',[exitEnd,...crossings[3].slice().reverse(),...crossings[2].slice().reverse(),...spur]]
];
export const foxStarts=entries.flatMap(([id,from])=>[[id,from+' → '+plaza],[id+'back',plaza+' → '+from]]);
export function foxWalk(id){
  const back=id.endsWith('back'),key=back?id.slice(0,-4):id;
  const entry=entries.find(q=>q[0]===key);
  if(!entry)return null;
  const [,from,path]=entry;
  const walk=parkWalk(path,[from,'광장 보행섬',plaza],spur[0],5,key,'별여우',back);
  const stripes=[...crossings,spur.slice(0,2)];
  const isStripe=(a,b)=>stripes.some(line=>line.includes(a)&&line.includes(b));
  const bands=[];let on=false;
  for(let j=1;j<walk.points.length;j++){
    if(isStripe(walk.points[j-1],walk.points[j])){
      if(!on)bands.push([j,j]);
      bands.at(-1)[1]=j;on=true
    }else on=false
  }
  // A tempting straight-line detour to the clock from the station path
  // would skip the two western crossings entirely.
  walk.maxStopGap=4;
  walk.foxBands=bands;walk.foxSpan={start:0,end:walk.points.length-1};
  return walk
}
export function foxCue(walk,step,remaining){
  if(!walk.foxBands)return '';
  for(const [j,[start,end]] of walk.foxBands.entries()){
    if(step<start){
      if(!j)return '첫 횡단보도까지 '+Math.max(1,Math.round(remaining-walk.remaining[start-1]))+' m';
      const [x,z]=walk.points[start-2],[u,v]=walk.points[start-1],[a,b]=walk.points[start];
      const turn=Math.atan2((u-x)*(b-v)-(v-z)*(a-u),(u-x)*(a-u)+(v-z)*(b-v));
      return '보행섬 · '+(Math.abs(turn)<.46?'직진':turn>0?'오른쪽':'왼쪽')
    }
    if(step<=end)return '횡단보도 '+(j+1)+'/3 · '+Math.max(1,Math.round(remaining-walk.remaining[end]))+' m'
  }
  return walk.title+'까지 '+Math.max(1,Math.round(remaining))+' m'
}
export function foxClear(x,z){
  return x>11992&&x<12026&&z>3155&&z<3189
}
export const lights=[
  ['살구빛',0xff9845,0xffe985],['민트빛',0x32d8bc,0xabfff1],['라일락빛',0xe480ff,0xffb4ed]
];
export const foxStamp='왕십리 별빛정원 · 별여우의 세 가지 소원';
export function foxColor(d){return Number.isInteger(d.foxLight)&&lights[d.foxLight]?d.foxLight:0}
export function sendStar(d,i,save){
  if(!Number.isInteger(i)||!lights[i])return false;
  const old=d.foxStars,choice=d.foxLight,stamps=d.collection;
  d.foxStars=(old&7)|(1<<i);d.foxLight=i;
  if(d.foxStars===7&&!stamps.includes(foxStamp))d.collection=[...stamps,foxStamp];
  if(save())return true;
  d.collection=stamps;
  if(old===undefined)delete d.foxStars;else d.foxStars=old;
  if(choice===undefined)delete d.foxLight;else d.foxLight=choice;
  return false
}

// Both the course selector and the neighbourhood map can point to the
// garden. Match the current position to a footway, including mid-crossing
// saves, and keep every intervening kerb in order on the way back.
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function project(line,point){
  let best=Infinity,at;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z;
    const u=Math.min(1,Math.max(0,((point[0]-x)*dx+(point[1]-z)*dz)/(dx*dx+dz*dz)));
    const gap=distance(point,[x+u*dx,z+u*dz]);
    if(gap<best){best=gap;at=i-1+u}
  }
  return {gap:best,at}
}
export function foxDetour(here,pin){
  const target=[pin.x,pin.z],out=pin.title===fox.name&&distance(target,foxGate)<.02;
  if(!out&&!pin.returning&&pin.title!=='걷던 코스')return null;
  if(here[0]<11938||here[0]>12014||here[1]<3154||here[1]>3229)return null;
  let best=Infinity,chosen=null;
  for(const [,,line] of entries){
    const a=project(line,here),b=project(line,target);
    if(a.gap>3.1||b.gap>2.1||a.gap+b.gap>=best)continue;
    if(!out&&(a.at<=b.at||a.at<line.length-spur.length-1))continue;
    best=a.gap+b.gap;
    const lo=Math.min(a.at,b.at),hi=Math.max(a.at,b.at);
    const via=line.filter((p,i)=>i>lo&&i<hi&&distance(p,here)>.05&&distance(p,target)>.05);
    chosen=[here,...(out?via:via.reverse()),target]
  }
  return chosen
}
