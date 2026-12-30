// The same OSM vertices are present in the city course, the two-bridge
// walk and the mail route. Keep their saved step numbers unchanged.
import {stampGarden} from './airmail.js';
import {bankTrail} from './jungnang-data.js';
import {parkWalk} from './forestpath.js';
export const kiteHouse={
  key:'kite',name:'성수 연 공방',spot:[12755.3,4356.9],approach:[12750.56,4356.3],target:[12767.45,4350.19],
  radius:13.4,view:'성동교에 띄운 방패연',button:'방패연 날리기',grove:true
};
export const paperColors=[
  ['홍매화',0xe34848,0xffb830,0x164b71],
  ['청사초롱',0x187ba4,0x67d5cc,0xd94143],
  ['보랏빛 달',0x835bb7,0xf799b3,0xffd455]
];
const path=bankTrail.slice(11,19),backward=path.slice().reverse(),station=bankTrail.slice(18);
export const counter=[12764.1,4363.3],launchPad=[12755.28,4358.39];
export const shadeTrees=[[12747.7,4361,.92,1],[12748.2,4374,1.02,0],[12759.3,4374,.81,2]];
export const benchSpot=[12747.95,4367];
export const posts=[
  [12747,4251.3,.161,'← 성동교 북단','바람개비 길','#19534d',-1],
  [12753,4311,-3.044,'성수 연 공방 ↑','숲 우체국 ↑','#284d78',-1],
  [12755.9,4363.5,-.64,'연 공방 →','← 성동교','#8b353b',1]
];
export const tethered=[[12743,4244.3,6.62,-1.32,-1.91],[12752.7,4245.1,10.47,1.8,-3.67],[12761.2,4246,7.55,2.76,-2.11]];
export const flowerBeds=Array.from({length:4},(_,i)=>[12741.22+i*1.184,4248.74+.216*i]);
export const crosswalk=path.slice(5,7);
export const workshopEnd=path.at(-1);
const labels=['성동교 북단','광나루로','숲 우체국 앞'];
export function kiteWalk(back){
  return parkWalk(path,labels.slice(),path[4],8,'kitewalk','성수 바람길',back)
}
export function postWalk(back){
  const walk=parkWalk(station,['숲 우체국 앞',stampGarden.name,'뚝섬역'],stampGarden.spot,8,'postwalk','뚝섬 우표길',back);
  // Do not offer the runway 87 m beyond the station or send the player
  // back up the previous walk to reach the kite shop.
  walk.maxStopGap=20;return walk
}
// The photo mark is partway along station[2] → station[3]. Preserve the
// original step numbers for existing long walks and saved detours.
export function stampWalk(id){
  const stationBound=id==='stampstation';
  if(!stationBound&&id!=='stampoffice')return null;
  const path=[stampGarden.spot,...(stationBound?station.slice(3):station.slice(0,3).reverse())];
  const walk=parkWalk(path,[stampGarden.name,stationBound?'아차산로':'왕십리로',stationBound?'뚝섬역':'숲 우체국 앞'],
    stationBound?station[5]:station[1],8,id,'뚝섬 우표길',false);
  walk.maxStopGap=20;return walk
}
export const kiteStarts=[
  ['kitewalk','성동교 북단 → 숲 우체국 앞'],['kitewalkback','숲 우체국 앞 → 성동교 북단'],
  ['kite',kiteHouse.name,...kiteHouse.approach,-1.357,-.106],
  ['postwalk','숲 우체국 앞 → 뚝섬역'],['postwalkback','뚝섬역 → 숲 우체국 앞']
];
const cached=new WeakMap();
export function bridgeGuide(route,step){
  if(!route||!step)return;
  if(!cached.has(route)){
    const i=route.points.findIndex(([x,z])=>x===path[4][0]&&z===path[4][1]);
    const back=i>=0&&route.points[i-1]?.[0]===path[5][0];
    const start=i-(back?3:4),line=back?backward:path;
    const match=i>=0&&line.every(([x,z],j)=>route.points[start+j]?.[0]===x&&route.points[start+j]?.[1]===z);
    cached.set(route,match?{start,end:start+line.length-1,back}:null)
  }
  const span=cached.get(route);
  if(!span)return;
  if(step>span.start&&step<=span.end)return span
}
export function bridgeCue(route,step,remaining){
  const span=bridgeGuide(route,step);
  if(!span)return '';
  const i=step-span.start,d=Math.max(1,Math.round(remaining-route.remaining[step]));
  if(span.back){
    if(i===1&&d<32)return '광나루로 횡단보도 · '+d+' m';
    if(i===2)return '건너서 왼쪽 · '+d+' m';
    if(i===3)return '오른쪽 성동교 · '+d+' m';
    if(i===4&&d>55)return '성동교 · 북단 방면'
  }else{
    if(i===4&&d<42)return '다리 끝 왼쪽 · '+d+' m';
    if(i===5)return '오른쪽 횡단보도 · '+d+' m';
    if(i===6)return '성수 연 공방 방면 · '+d+' m'
  }
  return ''
}
