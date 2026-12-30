import {parkWalk} from './forestpath.js';
import {craftTrail} from './yeonmu-data.js';
import {lakeTrail} from './ilgam-data.js';
import {unpack} from './geography.js';

// The long straight span of the western footway, from the packed OSM data.
// Positive lateral offsets point out over the river, away from traffic.
const a=[16741.8,7008.1],b=[17096.9,7589],angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
export const deckAngle=angle;
export const onSpan=(d,v=0)=>[a[0]+d*Math.cos(angle)+v*Math.sin(angle),a[1]-d*Math.sin(angle)+v*Math.cos(angle)];
export const riverScenes=[
  {name:'잠실대교 수달 여울',short:'수달 여울',key:'otters',spot:onSpan(54),target:onSpan(54,9.77),
    view:'강물 위 수달 가족',button:'수달 가족 관찰하기',radius:10,pitch:.066,otters:true},
  {name:'잠실대교 종이배 나루',short:'종이배 나루',key:'flotilla',spot:onSpan(548),target:onSpan(548,15.35),
    view:'불을 밝힌 종이배',button:'종이배 접기',radius:11,pitch:.051,flotilla:true}
];
export const riverStarts=riverScenes.map(({name,key,spot:[x,z],target:[a,b],pitch})=>[key,name,x,z,Math.atan2(x-a,z-b),pitch]);
export const sails=[
  ['살구 노을',0xff7054,0xffca56,'오늘도 잘 걸었어'],
  ['비취 물결',0x23c9b1,0x86edff,'내일도 만나자'],
  ['자줏빛 밤',0x9555cb,0xff85bc,'여기 오래 머물자']
];
export const sailIndex=value=>Number.isInteger(value)&&sails[value]?value:0;
export const bowStarts=[['hanwalk','자양로 → 잠실대교 → 석촌호수'],['hanwalkback','석촌호수 → 잠실대교 → 자양로']];
export const longStarts=[['eastramble','성수 → 일감호 → 석촌호수'],['eastrambleback','석촌호수 → 일감호 → 성수']];
const same=(p,q)=>p[0]===q[0]&&p[1]===q[1];
export function jamsilWalk(courses,id,from){
  const back=id.endsWith('back'),long=id.startsWith('eastramble');
  if(![...bowStarts,...longStarts].some(([key])=>key===id)||from!==(long&&!back?8:9))return null;
  const row=courses.find(([a,b])=>a===8&&b===9);
  if(!row)return null;
  const path=unpack(row[3]),index=path.findIndex(p=>same(p,lakeTrail.at(-1)));
  if(index<0||!same(craftTrail.at(-1),lakeTrail[0]))return null;
  const end=path.slice(index);
  if(!long)return parkWalk(end,['자양로','잠실대교','석촌호수'],onSpan(222.5),9,'hanwalk','한강 물빛길',back);
  const full=[...craftTrail,...lakeTrail.slice(1),...end.slice(1)];
  return parkWalk(full,['성수','일감호','석촌호수'],lakeTrail[35],from,'eastramble','성수에서 잠실까지',back)
}
