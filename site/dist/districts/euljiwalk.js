import {span,project,onNewEdge} from './walksection.js';
import {marketTrail} from './bangsan-data.js';

const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const start=marketTrail.findIndex(p=>same(p,[8358,2688.5]));
export const arcade=marketTrail.slice(start,start+8);
const old=[[8358,2688.5],[8390.3,2617.4],[8440.5,2614.3],[8439.8,2600.2],
  [8614.8,2589.4],[8623,2580.6],[8615,2571.8],[8614.6,2562.3]];
export const chung=marketTrail.slice(1,7);
const oldChung=[[8122.2,2565.1],[8127.8,2620.2],[8182.6,2616.2],
  [8184.8,2634.5],[8187.3,2667.8],[8214.6,2666]];
export const arcadeSpan=span(arcade),chungSpan=span(chung);
export function arcadeCue(route,step,left){
  const c=chungSpan(route,step);
  if(c){
    const j=(step-c.a)*c.dir,d=Math.max(1,Math.round(left-route.remaining[step]));
    if(j===(c.dir>0?3:2))return '충무로 횡단보도 · '+d+' m';
    if(j===(c.dir>0?2:3)&&d<36)return '횡단보도까지 '+d+' m';
    if(j===4&&c.dir>0&&d<20)return '왼쪽 인쇄 골목';
    if(j===1&&c.dir<0&&d<20)return '오른쪽 을지로13길';
    return ''
  }
  const s=arcadeSpan(route,step);
  if(!s)return '';
  const j=(step-s.a)*s.dir,d=Math.max(1,Math.round(left-route.remaining[step]));
  if(j===(s.dir>0?3:2))return '을지로 횡단보도 · '+d+' m';
  if(j===(s.dir>0?2:3)&&d<34)return '횡단보도까지 '+d+' m';
  if(j===(s.dir>0?6:5)&&d<26)return s.dir>0?'왼쪽 인쇄 골목':'달전구 쪽 보도';
  return ''
}
export function resumeArcade(route,saved){
  if(!saved||saved.arcadeVersion||saved.nearby)return saved;
  const s=arcadeSpan(route,saved.step);if(!s)return saved;
  const j=(saved.step-s.a)*s.dir;
  if(project(saved,old[j-s.dir],old[j]).d>1.45)return saved;
  // The old 175 m stretch now spans two sidewalk edges. Match in metres,
  // not by the vertex number, including the reverse approach to the corner.
  let nearest=Infinity,result;
  for(let step=s.start+1;step<=s.end;step++){
    const a=route.points[step-1],b=route.points[step],{x,z,d}=project(saved,a,b);
    if(d>=nearest)continue;
    nearest=d;result={...saved,x,z,step,yaw:Math.atan2(a[0]-b[0],a[1]-b[1]),arcadeVersion:1}
  }
  return result
}
// The packed southern carriageway runs against the building outlines.
// Ease eastbound scenery traffic towards the median before the shop doors.
export const lane=[[8347,2620.15],[8380,2613.84],[8452,2609.35],[8485,2611.55]];
export function eastbound(points){
  // Keep the printed-paper shop's south kerb clear. The road here is
  // 9.7 m wide. Ease in and out inside the same eastbound carriageway.
  const j=points.findIndex(p=>same(p,[7550.7,2660.9]));
  if(j>=0&&same(points[j+1],[7747.9,2655]))
    points.splice(j+1,0,[7671,2657.3],[7702,2654.1],[7727,2653.35]);
  const i=points.findIndex(p=>same(p,[8184.3,2630.3]));
  if(i>=0&&same(points[i+1],[9035.8,2577.2]))points.splice(i+1,0,...lane);
  return points
}

// Preserve progress on each corresponding leg, including saves inside a
// turn where simply choosing the nearest edge could skip the crossing.
export function resumeChung(route,saved){
  if(!saved||saved.chungVersion||saved.nearby)return saved;
  const s=chungSpan(route,saved.step);if(!s)return saved;
  return onNewEdge(saved,s,oldChung,chung,'chungVersion')
}
export const alleyTheatre={
  name:'충무로 골목극장',spot:[8187.9,2608.9],target:[8192.3,2595.1],
  angle:0,at:(u,v)=>[8192.3+u,2595.1+v],pose:[-2.468,2.73],radius:6.5,view:'서울의 세 장면',button:'극장 앞 사진 찍기',pitch:.04
};
export function theatreHit(x,z){
  const [u,v]=alleyTheatre.target;
  if(Math.abs(x-u)<4.58&&z>v-1.36&&z<v+1.99)return true;
  if(x<8198.45||x>8213.55||z<2598.58||z>2600.22)return false;
  // Two benches and a planter on either side of the centre lamp.
  const d=Math.abs(x-8206);
  return d<.55||d>6.45||Math.abs(d-2.07)<1.43||Math.abs(d-4.93)<1.43
}
export function chungSpace(x,z){
  if(x<8123||x>8218||z<2591||z>2671)return false;
  return x>8184&&z<2611||Math.abs(z-2612.2+(x-8126.9)*.054)<2.2||
    z>2606&&Math.abs(x-8189.7-(z-2608.8)*.087)<2.43
}
