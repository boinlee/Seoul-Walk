import {frameRoute,frameTitle} from './railwork.js';
import {parkWalk} from './forestpath.js';
import {bankTrail} from './jungnang-data.js';

// The walk stays on the existing packed 5–8 course. The fictional mail
// counters sit in open lots beside it, facing the nearest pavement.
function lot(key,name,spot,target,span,depth){
  const angle=Math.atan2(spot[0]-target[0],spot[1]-target[1]),c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[target[0]+c*u+s*v,target[1]-s*u+c*v];
  return {key,name,spot,target,angle,c,s,at,span,depth,mail:true}
}
export const offices=[
  lot('woodpost','성동교 숲 우체국',[12752.43,4391.67],[12771.28,4389.29],5.2,2.84),
  lot('brickpost','성수 편지창고',[13520.55,4953.68],[13513.65,4971.38],5.2,2.84)
].map((e,i)=>({...e,index:i+34,door:e.at(0,3.68),title:e.name}));
export const airfield={
  ...lot('airfield','뚝섬 우편 비행장',[13037.42,4736.49],[13044.58,4718.89],5.38,5.54),
  approach:[13039.83,4730.56],view:'빨간 복엽기와 서울 하늘',button:'우편 비행기 타기',pitch:-.121,radius:9.4
};
export const stampGarden={
  ...lot('stampgarden','구름 우표 정원',[12802.03,4604.9],[12816.48,4592.56],10.71,1.911),
  radius:9.5,maxGap:12,portrait:true,grove:true,pitch:-.124,button:'그림 우표 찍기',view:'뚝섬 우표 세 장'
};
export const mailLots=[offices[0],airfield,offices[1]];
export const displays=[...mailLots,stampGarden];
export const mailStops=mailLots.map(e=>e.name);
export const mailStarts=[
  [stampGarden.key,stampGarden.name,...stampGarden.spot,stampGarden.angle,stampGarden.pitch],
  ['stampstation','구름 우표 정원 → 뚝섬역'],['stampoffice','구름 우표 정원 → 숲 우체국 앞'],
  ['airmail','밤우편 · 성동교 → 뚝섬역 → 성수'],['airmailback','밤우편 · 성수 → 뚝섬역 → 성동교'],
  ['railwalk','뚝섬역 → 성수'],['railwalkback','성수 → 뚝섬역'],
  ...mailLots.map(e=>e===airfield?[e.key,e.name,...e.approach,e.angle,e.pitch]:
    [e.key,e.name,...e.at(-1.47,7.23),e.angle-.137,-.117])
];
export const guidedMail=id=>id==='airmail'||id==='airmailback';
export const ttukseom=bankTrail.at(-1);
export const bridge=bankTrail.find(([x,z])=>x===12709.5&&z===3997.9);
export function mailWalk(rows,id,unpack){
  const row=rows.find(r=>r[0]===5&&r[1]===8);
  if(!row)return null;
  const all=unpack(row[3]),long=guidedMail(id);
  const i=all.findIndex(([x,z])=>long?x===bridge[0]&&z===bridge[1]:x===13135.8&&z===4776.5);
  if(i<0)return null;
  const path=all.slice(i);
  // Only the short walk needs the station projection as a new vertex.
  if(!long)path.unshift(ttukseom);
  return parkWalk(path,long?['성동교','뚝섬역','성수']:['뚝섬역','아차산로','성수'],
    long?ttukseom:path[5],8,long?'airmail':frameRoute(id)?'railframes':'railwalk',
    long?'뚝섬 밤우편':frameRoute(id)?frameTitle:'뚝섬 고가길',id.endsWith('back'))
}

// Pose in runway coordinates. Reversing the smooth climb keeps both the
// pilot and aircraft continuous even if the player lands during takeoff.
export function flight(t,show){
  if(!show)return {u:0,h:0,roll:0,pitch:0,f:0};
  const f=Math.max(0,Math.min(1,show.f+(t-show.since)*(show.up?1:-1)/4));
  const v=f*f*(3-2*f);
  return {u:v*(3.4+1.12*Math.sin(t*.81)),h:v*(78+.79*Math.sin(t*1.68)),roll:v*.113*Math.sin(.87*t),pitch:v*.048*Math.sin(t*1.68)+v*(1-v)*.72,f}
}
