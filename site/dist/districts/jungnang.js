// Keep the two crossings distinct from the three Han River cruise spots.
// Their positions and the Ttukseom connection come from the OSM footways.
import {bankTrail} from './jungnang-data.js';
import {parkWalk} from './forestpath.js';
const [east,elbow,west]=bankTrail;
const mid=bankTrail.find(([x,z])=>x===12709.5&&z===3997.9);
const mix=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t];
const wind=mix([12719.2,4066.9],[12731.5,4166.1],.377);
export const wingTints=[['산호 노을',0xff7d60,0xffcd64],['옥빛 물결',0x34d4cf,0x81bcff],['라일락 밤',0xda88ff,0xff97c3]];
export const riverViews=[
  {name:'살곶이다리',key:'salgoji',spot:mix(elbow,east,.279),target:[12946.25,4072.56],radius:8.5,pitch:.176,
    button:'백로 사진 찍기',view:'물억새 사이의 백로',grove:true,egret:true},
  {name:'성동교',key:'seongdong',spot:wind,target:[12726.65,4126.98],radius:9,pitch:-.04,
    button:'바람개비 물들이기',view:'바람개비 불빛',wind:true}
];
export const bankStarts=[['jungnang','살곶이다리 → 뚝섬역'],['jungnangback','뚝섬역 → 살곶이다리'],
  ...riverViews.map(({key,name,spot:[x,z],target:[a,b],pitch},i)=>
    [key,name+(i?' 바람개비 길':' 백로 여울'),x,z,Math.atan2(x-a,z-b),pitch])];
export function bankWalk(back){
  return parkWalk(bankTrail,['살곶이다리','성동교','뚝섬역'],mid,8,'jungnang','중랑천 두 다리',back)
}
export function footbridge(f){
  if(!f.bridge||f.type!==2)return;
  const [a,b]=f.p[0],[x,z]=f.p.at(-1);
  if(a===west[0]&&b===west[1]&&x===east[0]&&z===east[1])return 'salgoji';
  if(a===mid[0]&&b===mid[1]&&x===12736.7&&z===4252.6)return 'seongdong'
}
