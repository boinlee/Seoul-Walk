import {marketTrail} from './bangsan-data.js';
import {span,onNewEdge} from './walksection.js';

const oldCreek=[[7565.1,2413.6],[7563.7,2419.2],[7571.2,2424.9],[7575.4,2430.1]];
const oldMarket=[[8642.4,2528.8],[8656.5,2526],[8662.8,2524.9],[8662.5,2520],[8675.6,2519.4]];
const i=marketTrail.findIndex(([x,z])=>x===8642.4&&z===2528.8);
export const creek=[oldCreek[0],[7562.6,2423.9],[7571.2,2427.6],oldCreek[3]];
export const corner=marketTrail.slice(i,i+oldMarket.length);
const sections=[[oldCreek,creek],[oldMarket,corner]].map(([old,path])=>({old,path,match:span(path)}));
export function resumeMarket(route,saved){
  if(!saved||saved.marketVersion||saved.nearby)return saved;
  for(const {old,path,match} of sections){
    const s=match(route,saved.step);
    if(s)return onNewEdge(saved,s,old,path,'marketVersion')
  }
  return saved
}
export function marketCue(route,step,left){
  for(const {match,path} of sections){
    const s=match(route,step);if(!s)continue;
    const j=(step-s.a)*s.dir-Number(s.dir>0),d=Math.max(1,Math.round(left-route.remaining[step]));
    if(path===creek){
      if(j===0)return '장통교 앞 건널목 · '+d+' m';
      if(j===1)return s.dir>0?'왼쪽 골목으로':'장통교 쪽으로'
    }else{
      if(j===2)return '창경궁로 횡단보도 · '+d+' m';
      if(j===(s.dir>0?1:3))return '창경궁로 건너기까지 '+d+' m';
      if(j===3)return '오른쪽 을지로33길';
      if(j===1)return '오른쪽 조명 골목'
    }
  }
  return ''
}

export const marketSpan=(route,step)=>sections[0].match(route,step)||sections[1].match(route,step);

// The lawn is a game installation. Keep its stage clear of both kerbs.
const angle=2.90348,c=Math.cos(angle),s=Math.sin(angle),target=[7560.5,2432.55];
const at=(u,v)=>[target[0]+c*u+s*v,target[1]-s*u+c*v];
export const tiger={
  name:'장통교 호작도',spot:[7564.32,2424.64],target,at,angle,radius:5.2,pose:[-1.65,2.21],
  view:'까치와 호랑이의 달맞이',button:'호랑이와 사진 찍기',pitch:-.02,
  start:['magpie','장통교 호작도',...at(0,6.8),angle,-.04]
};
export function stageHit(x,z){
  if(x<7555||x>7566||z<2429||z>2436)return false;
  const a=x-target[0],b=z-target[1];
  return Math.abs(a*c-b*s)<4.35&&Math.abs(a*s+b*c)<1.89
}
export function marketClear(x,z){
  if(x>7554&&x<7568&&z>2421&&z<2436||x>7563&&x<7576&&z>2423&&z<2432)return true;
  return x>8655&&x<8677&&z>2509&&z<2525
}

// Western wall of 10402700. Centre the portrait on the large print.
const yaw=Math.atan2(-18.1,1.3),centre=[8676.2+1.3*.6695,2498.2+18.1*.6695];
const windowPoint=(u,v)=>[centre[0]+u*Math.cos(yaw)+v*Math.sin(yaw),centre[1]-u*Math.sin(yaw)+v*Math.cos(yaw)];
export const gallery={
  name:'을지 은하수 사진관',spot:[8675.19,2513.6],radius:3.8,angle:yaw,
  target:windowPoint(2.54,0),at:(u,v)=>windowPoint(2.54+u,v),pose:[-2.26,1.41],
  view:'골목에 걸린 나의 서울',button:'사진관에 전시하기',pitch:.04,
  start:['silverprint','을지 은하수 사진관',...windowPoint(2.78,4.57),yaw,.047]
};
