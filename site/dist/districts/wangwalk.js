// The four crossings are in walking order from the clock to exit 8.
// Keep the break between successive markings: each is a pedestrian island.
import {parkWalk} from './forestpath.js';
export const clockEnd=[11943,3158.6],exitEnd=[11997.8,3223.4];
export const crossings=[
  [[11953.9,3159.3],[11956.9,3162.8],[11959,3165.3]],
  [[11962.8,3167.9],[11965.6,3170.3],[11984.4,3183]],
  [[11988.1,3189],[11988,3210.4]],
  [[11991.4,3214],[12001.9,3214.4]]
];
const line=[clockEnd,...crossings.flat(),exitEnd],reverse=line.slice().reverse();
const index=new WeakMap(),same=(p,q)=>p&&p[0]===q[0]&&p[1]===q[1];
const labels=['왕십리 시계탑','왕십리광장','왕십리역 8번 출구'];
export const plazaStarts=[['wangwalk',labels[0]+' → '+labels[2]],['wangwalkback',labels[2]+' → '+labels[0]]];
function match(points){
  const start=points.findIndex(p=>same(p,clockEnd)||same(p,exitEnd));
  if(start<0)return null;
  const back=same(points[start],exitEnd),path=back?reverse:line;
  if(!path.every((q,i)=>same(points[start+i],q)))return null;
  const ends=back?[2,4,7,10]:[3,6,8,10];
  return {start,end:start+path.length-1,ends,back}
}
export function plazaWalk(rows,back,unpack){
  const row=rows.find(r=>r[0]===5&&r[1]===8);
  if(!row)return null;
  const points=unpack(row[3]),m=match(points);
  if(!m||m.back)return null;
  return parkWalk(points.slice(m.start,m.end+1),labels.slice(),line[6],5,'wangwalk','왕십리 건널목',back)
}
export function plazaSpan(route,step){
  if(!route||!step)return null;
  if(!index.has(route))index.set(route,match(route.points));
  const span=index.get(route);
  return span&&step>span.start&&step<=span.end?span:null
}
export function crossingCue(route,step,remaining){
  const span=plazaSpan(route,step);
  if(!span)return '';
  const {start,ends}=span,i=step-start,n=ends.findIndex(v=>v>=i);
  if(n<0)return '';
  const metres=Math.max(1,Math.round(remaining-route.remaining[start+ends[n]]));
  // Read the branch before entering the island, even at running speed.
  const turns=span.back?['오른쪽','왼쪽','직진']:['직진','오른쪽','왼쪽'];
  if(i===1)return '잠시 후 · 첫 횡단보도';
  if(i===ends[n-1]+1)return '보행섬 · '+turns[n-1];
  return '횡단보도 '+(n+1)+'/4 · '+metres+' m'+(n<3&&metres<7?' '+turns[n]:'')
}

// Only move players who saved on the retired road-centre detour. Positions
// already on a current crossing, free walks and shop detours are untouched.
const old=[[11956.9,3162.8],[11942.6,3165],[11953.7,3177.2],[11948,3188.7],
  [11964.3,3198.4],[11988.1,3205.7],[12006.2,3204.7],[11995.8,3214.2],[12001.9,3214.4]];
export function resumePlaza(route,saved){
  if(!saved||saved.plazaVersion||saved.nearby)return saved;
  const span=plazaSpan(route,saved.step);
  if(!span)return saved;
  const {start,back}=span,i=saved.step-start;
  const j=back?9-i:i-3;
  if(j<0||j>=old.length-1)return saved;
  const [a,b]=old[j],dx=old[j+1][0]-a,dz=old[j+1][1]-b;
  const t=Math.min(1,Math.max(0,((saved.x-a)*dx+(saved.z-b)*dz)/(dx*dx+dz*dz)));
  if(Math.hypot(saved.x-a-t*dx,saved.z-b-t*dz)>2.6)return saved;
  const dist=([x,z])=>Math.hypot(saved.x-x,saved.z-z);
  const p=crossings.flatMap(q=>[q[0],q.at(-1)]).sort((a,b)=>dist(a)-dist(b))[0];
  const step=start+(back?reverse:line).indexOf(p)+1,[x,z]=p,[u,v]=route.points[step];
  return {...saved,step,x,z,yaw:Math.atan2(x-u,z-v),plazaVersion:1}
}
