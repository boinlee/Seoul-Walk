// Both the hanging installation and its photo mark lie on the same measured
// road segment. Only the model moves when the visitor pulls the cord.
import {hillWalk} from './hillpath.js';
import {parkWalk} from './forestpath.js';
import {westGate} from './filmwalk.js';

export const lampTitle='별동물 등불길',lampStamp='북아현 별동물 등불길 · 등불 세 송이';
export const skyLamps=[
  ['moonrabbit','Moonbunny','북아현 달토끼','별을 품은 달토끼',[5096.2,2967.9],[5118.5,2906.1],.46,0xff8ab4],
  ['maplefox','Maplefox','고갯길 단풍여우','단풍잎을 닮은 여우',[5156.6,2869.1],[5209.7,2848.6],.48,0xff9a43],
  ['cloudlamp','Cloudwhale','경기대 구름고래','구름 사이로 헤엄치는 고래',[5304.4,2835.6],[5424.2,2883.4],.43,0x66dfee]
].map(([key,model,name,view,[a,b],[u,v],t,tone],index)=>{
  const x=a+(u-a)*t,z=b+(v-b)*t,angle=Math.atan2(a-u,b-v),s=Math.sin(angle),c=Math.cos(angle);
  const at=(i,j)=>[x+i*c+j*s,z-i*s+j*c],short=name.split(' ')[1];
  return {key,model,name,short,view,index,angle,at,tone,spot:at(0,10.7),target:[x,z],
    pitch:-.19,radius:7.6,maxGap:3,button:short+' 등불 내리기'}
});
export const lampStops=skyLamps.map(q=>q.name);
export const lampStarts=[
  ['lanternwalk',lampTitle+' · 북아현 → 충정로'],['lanternwalkback',lampTitle+' · 충정로 → 북아현'],
  ...skyLamps.map(e=>[e.key,e.name,...e.spot,e.angle,e.pitch])
];
export const lampRoute=id=>id==='lanternwalk'||id==='lanternwalkback';
export function lampWalk(rows,id,unpack){
  if(!lampRoute(id))return null;
  const west=hillWalk(rows,'threadwalk',unpack),long=hillWalk(rows,'hillwalk',unpack);
  if(!west||!long)return null;
  const start=west.points.length-1,end=long.points.findIndex(([x,z])=>x===westGate[0]&&z===westGate[1]);
  if(end<start)return null;
  const path=[west.points.at(-1),...long.points.slice(start,end+1)];
  return parkWalk(path,['북아현 팝업북','단풍여우','충정로'],skyLamps[1].spot,7,'lanternwalk',lampTitle,id.endsWith('back'))
}
export function lowered(t,show){
  if(!show)return 0;
  const f=Math.min(1,Math.max(0,(t-show.start)/1.08));
  return show.from+(show.to-show.from)*f*f*(3-2*f)
}
