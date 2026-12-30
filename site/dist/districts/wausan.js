// The end of this leg and the start of sinchon are the same vertex of the
// Hongdae–Gwanghwamun walk. The installations are set back from the footway.
import {parkWalk} from './forestpath.js';

function frame(spot,target,span,depth){
  const angle=Math.atan2(spot[0]-target[0],spot[1]-target[1]),s=Math.sin(angle),c=Math.cos(angle);
  const at=(u,v)=>[target[0]+u*c+v*s,target[1]-u*s+v*c];
  return {spot,target,angle,s,c,at,span,depth}
}
export const comic={
  ...frame([2496.43,3655.14],[2509.83,3661.88],7.7,1.51),
  key:'comicwall',name:'홍대 한 컷 만화벽',short:'한 컷 만화벽',button:'내 만화 그리기',
  view:'거리에서 그린 한 컷',pitch:-.124,radius:8.75
};
export const bakery={
  ...frame([2682.59,3633.71],[2677.37,3644.52],3.97,1.64),
  key:'goldfish',title:'신촌 별빛 붕어빵',kind:30
};
bakery.door=bakery.at(-.824,2.12);
// Independent footprints leave a gap on either side of the food stand.
export const sideTables=[-1,1].map(d=>({
  ...frame(bakery.at(10*d,10),bakery.at(10*d,0),3.51,1.42),d
}));
export const wausanStarts=[
  ['wausan','홍대 → 레드로드 → 신촌'],['wausanback','신촌 → 레드로드 → 홍대'],
  [comic.key,comic.name,...comic.spot,comic.angle,comic.pitch],
  [bakery.key,bakery.title,...bakery.at(.043,5.298),bakery.angle,-.196]
];
export function wausanWalk(rows,id,unpack){
  const row=rows.find(([a,b])=>a===7&&b===1);
  if(!row||!['wausan','wausanback'].includes(id))return null;
  const path=unpack(row[3]);
  const end=path.findIndex(([x,z])=>x===3109.2&&z===3782.4);
  const stage=path.find(([x,z])=>x===2333.9&&z===3732);
  if(end<1||!stage)return null;
  return parkWalk(path.slice(0,end+1),['홍대','레드로드','신촌'],stage,7,'wausan','만화 골목',id==='wausanback')
}
export function streetArt(x,z){
  if(x>2461&&x<2548&&z>3625&&z<3703)return comic;
  if(x>2643&&x<2719&&z>3595&&z<3685)return bakery
}
export function artFootprint(x,z){
  const e=streetArt(x,z);
  if(!e)return;
  const u=x-e.target[0],v=z-e.target[1];
  const side=u*e.c-v*e.s,front=Math.abs(u*e.s+v*e.c);
  if(Math.abs(side)<e.span&&front<e.depth)return e;
  if(e===bakery&&front<sideTables[0].depth&&Math.abs(Math.abs(side)-10)<sideTables[0].span)return sideTables[side>0?1:0]
}
// The awning of a generated cart touched the walking camera on this bend.
// Keep both directions clear, including the space behind the player.
export function narrowWalk(x,z){
  return x>2823&&x<2893&&Math.abs(z-(3664.8+(x-2841.1)*26.1/55.2))<3.71
}
