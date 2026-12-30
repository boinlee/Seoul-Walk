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
export function bankWalk(back){
  return parkWalk(bankTrail,['살곶이다리','성동교','뚝섬역'],mid,8,'jungnang','중랑천 두 다리',back)
}
export function footbridge(f){
  if(!f.bridge||f.type!==2)return;
  const [a,b]=f.p[0],[x,z]=f.p.at(-1);
  if(a===west[0]&&b===west[1]&&x===east[0]&&z===east[1])return 'salgoji';
  if(a===mid[0]&&b===mid[1]&&x===12736.7&&z===4252.6)return 'seongdong'
}

// The west end of the stone bridge meets the campus pavement one turn
// before Seongdonggyo. Join at that vertex, without a 31.5 m out-and-back.
const approach=bankTrail.slice(0,bankTrail.indexOf(mid)+1);
const fork=approach.at(-2),same=(p,q)=>p?.[0]===q[0]&&p[1]===q[1];
export const paperBird={
  key:'reedgarden',name:'살곶이 종이학 정원',short:'종이학 정원',spot:mix(elbow,west,.445),target:[12899.6,4020.5],
  radius:7,pitch:-.074,portrait:true,button:'종이학에 소원 담기',view:'달을 건너는 종이학',grove:true
};
export const wishes=[
  ['다시 만날 우리',0xfff9f0,0xf78e89],
  ['새로운 시작',0xb1fff3,0x388bc8],
  ['편안한 내일',0xffdbfa,0x9c7cff]
];
export const wishOf=i=>Number.isInteger(i)&&wishes[i]?wishes[i]:wishes[0];
export const birdStamp='살곶이 물새길 · 백로와 종이학 도장';
export const birdStarts=[['campusbank','행당동 → 살곶이길 → 살곶이다리'],['campusbankback','살곶이다리 → 살곶이길 → 행당동']];
export function reedWalk(back){
  return parkWalk(approach.slice().reverse(),['성동교 북단','종이학 정원','살곶이다리'],paperBird.spot,8,'reedwalk','살곶이 물새길',back)
}
export function campusBank(walk,back){
  if(!walk||!same(walk.points.at(-2),fork)||!same(walk.points.at(-1),mid))return null;
  const path=walk.points.slice(0,-2).concat(approach.slice(0,-1).reverse());
  return parkWalk(path,['행당동','살곶이길','살곶이다리'],approach[5],5,'campusbank','대학가에서 물새길까지',back)
}
export function reedCue(route,step,remaining){
  const to=route.points[step],from=route.points[step-1];
  if(!from||!to||to[0]<12709||to[0]>13010||to[1]<3996||to[1]>4158)return '';
  const i=approach.findIndex(q=>same(to,q));
  if(i<0)return '';
  const towardsRiver=approach[i+1]&&same(from,approach[i+1]);
  if(!towardsRiver&&(!i||!same(from,approach[i-1])))return '';
  const d=Math.max(1,Math.round(remaining-route.remaining[step]));
  if(i===5)return '살곶이길 횡단보도 · '+d+' m';
  if(i===(towardsRiver?4:6))return '건너서 왼쪽 · '+d+' m';
  if(i===(towardsRiver?3:2))return '자전거길 합류 · '+d+' m';
  if(towardsRiver&&i===7&&d<36)return '살곶이길로 왼쪽 · '+d+' m';
  if(!towardsRiver&&i===10&&route.id==='campusbankback')return '오른쪽 뒤 대학가 · '+d+' m';
  return ''
}
export const bankStarts=[['jungnang','살곶이다리 → 뚝섬역'],['jungnangback','뚝섬역 → 살곶이다리'],
  ['reedwalk','성동교 북단 → 살곶이다리'],['reedwalkback','살곶이다리 → 성동교 북단'],
  [paperBird.key,paperBird.name,...paperBird.spot,Math.atan2(paperBird.spot[0]-paperBird.target[0],paperBird.spot[1]-paperBird.target[1]),paperBird.pitch],
  ...riverViews.map(({key,name,spot:[x,z],target:[a,b],pitch},i)=>
    [key,name+(i?' 바람개비 길':' 백로 여울'),x,z,Math.atan2(x-a,z-b),pitch])];
