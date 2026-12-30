import {marketTrail} from './bangsan-data.js';

const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const start=marketTrail.findIndex(p=>same(p,[8358,2688.5]));
export const arcade=marketTrail.slice(start,start+8);
const old=[[8358,2688.5],[8390.3,2617.4],[8440.5,2614.3],[8439.8,2600.2],
  [8614.8,2589.4],[8623,2580.6],[8615,2571.8],[8614.6,2562.3]];
const cache=new WeakMap();
function section(route){
  const a=route.points.findIndex(p=>same(p,arcade[0]));
  if(a<0)return null;
  const dir=same(route.points[a+1],arcade[1])?1:-1;
  if(!arcade.every((p,j)=>same(route.points[a+j*dir],p)))return null;
  const b=a+(arcade.length-1)*dir;
  return {a,dir,start:Math.min(a,b),end:Math.max(a,b)}
}
export function arcadeSpan(route,step){
  if(!route?.points||!step||route.local)return;
  if(!cache.has(route))cache.set(route,section(route));
  const s=cache.get(route);
  if(s&&step>s.start&&step<=s.end)return s
}
export function arcadeCue(route,step,left){
  const s=arcadeSpan(route,step);
  if(!s)return '';
  const j=(step-s.a)*s.dir,d=Math.max(1,Math.round(left-route.remaining[step]));
  if(j===(s.dir>0?3:2))return '을지로 횡단보도 · '+d+' m';
  if(j===(s.dir>0?2:3)&&d<34)return '횡단보도까지 '+d+' m';
  if(j===(s.dir>0?6:5)&&d<26)return s.dir>0?'왼쪽 인쇄 골목':'달전구 쪽 보도';
  return ''
}
function project(p,[x,z],[u,v]){
  const dx=u-x,dz=v-z,t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz)));
  const a=x+t*dx,b=z+t*dz;
  return {x:a,z:b,d:Math.hypot(a-p.x,b-p.z)}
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
  const i=points.findIndex(p=>same(p,[8184.3,2630.3]));
  if(i>=0&&same(points[i+1],[9035.8,2577.2]))points.splice(i+1,0,...lane);
  return points
}
