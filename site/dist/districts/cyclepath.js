import {northDocks,northLane,northBounds,nearNorth,northBridges,belowDeck} from './northbank.js';
// Real lane and two mapped rental points. The west rack is a game stop at
// the Hongdae walk. Keep the eastern park approach separate from the lane.
import {rentalPins,cycleway,stationAccess} from './yeouido-data.js';
const lane=cycleway.concat(stationAccess.slice(1));
export const paints=[['물빛 민트',0x129f95],['동백 빨강',0xe44747],['은행 노랑',0xffb32b]];
export const southDocks=[
  ['서강 나루',2035.3,6299.9,-.48,0],
  ['물빛광장',...rentalPins[0],2.618,14],
  ['여의나루',...rentalPins[1],2.7,lane.length-1]
].map(([name,x,z,a,index],id)=>{
  const s=Math.sin(a),c=Math.cos(a);
  return {name,x,z,a,index,id,s,c,district:6,door:[x+s*3.8,z+c*3.8]}
});
export const docks=[...southDocks,...northDocks];
export function rackHit(x,z){
  if((x<2029||x>3044||z<6293||z>6902)&&!northBounds(x,z))return;
  return docks.find(d=>{
    const u=x-d.x,v=z-d.z;
    return Math.abs(u*d.c-v*d.s)<4.89&&Math.abs(u*d.s+v*d.c+.32)<1.86
  })
}
export function rideWay(start,end){
  const a=docks[start],b=docks[end];
  if(!a||!b||a===b||!Number.isInteger(start)||!Number.isInteger(end)||(start<3)!==(end<3))return null;
  const path=(start<3?lane:northLane).slice(Math.min(a.index,b.index),Math.max(a.index,b.index)+1);
  if(start>end)path.reverse();
  const points=[a.door,...path,b.door],remaining=points.map(()=>0);
  for(let i=points.length-2;i>=0;i--){
    const [x,z]=points[i],[u,v]=points[i+1];
    remaining[i]=remaining[i+1]+Math.hypot(u-x,v-z)
  }
  const id='cycle/'+start+'/'+end;
  const from=a.district,to=b.district;
  return {id,from,to,bike:{start,end},title:b.name,points,remaining,length:remaining[0],
    legs:[{from,to,id,end:points.length-1}],stops:[from,to]}
}
export const segments=[];
let offset=0;
for(let i=1;i<lane.length;i++){
  const [x,z]=lane[i-1],dx=lane[i][0]-x,dz=lane[i][1]-z,l=Math.hypot(dx,dz);
  segments.push({x,z,dx,dz,l,offset,approach:i>=cycleway.length});
  offset+=l
}
export function cycleClear(x,z){
  if(x<2010||x>3055||z<6283||z>6965)return nearNorth(x,z)||belowDeck(x,z,2);
  if(docks.some(d=>(d.x-x)**2+(d.z-z)**2<196))return true;
  for(const s of segments){
    const a=x-s.x,b=z-s.z;
    if(Math.abs(a)>Math.abs(s.dx)+3.2||Math.abs(b)>Math.abs(s.dz)+3.2)continue;
    const t=Math.min(1,Math.max(0,(a*s.dx+b*s.dz)/(s.l*s.l)));
    if((a-t*s.dx)**2+(b-t*s.dz)**2<9.5)return true
  }
  return false
}

// Supports can straddle prop-block boundaries. Their footprints must also
// work before a neighbouring mesh has streamed in and after a saved return.
export const underpass={x:2712.6,z:6656.95,a:Math.atan2(-47.5,38.8),piers:[]};
for(const u of [-19,0,19])for(const v of [-16.9,7.6]){
  const {x,z,a}=underpass,c=Math.cos(a),s=Math.sin(a);
  underpass.piers.push({u,v,x:x+c*u+s*v,z:z-s*u+c*v})
}
const bankPiers=northBridges.flatMap(b=>b.piers);
export function support(x,z){
  if(northBounds(x,z))return bankPiers.find(p=>(p.x-x)**2+(p.z-z)**2<1.39**2);
  if(x<2680||x>2745||z<6625||z>6690)return;
  return underpass.piers.find(p=>(p.x-x)**2+(p.z-z)**2<1.39**2)
}
export function clearCyclePath(x,z){
  const pier=support(x,z);
  if(!pier)return rackHit(x,z)?.door||[x,z];
  const a=Math.atan2(z-pier.z,x-pier.x);
  return [pier.x+1.71*Math.cos(a),pier.z+1.71*Math.sin(a)]
}
