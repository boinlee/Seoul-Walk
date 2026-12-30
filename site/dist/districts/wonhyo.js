// Endpoints on the original Namsan–Hangang footway. Use coordinates to
// preserve old saves and avoid guessing a junction by its street name.
import {parkWalk} from './forestpath.js';
export const gates=[
  [7737.5,4246.1],[7541.3,4848.4],[6309.7,5352],[5484.9,5980.4],
  [4474.9,6687.7],[3453.2,7344.6],[2972.8,6817.4]
];
const places=['남산서울타워','해방촌','남영역','새창로','원효대교 북단','원효대교 남단','여의도한강공원'];
const lines=[
  ['namsanwalk','부엉이 쉼터','남산 솔숲길',[8197.6,4551.6]],
  ['huamwalk','후암동','후암동 책방길',[7001.4,4765.3]],
  ['hyochangwalk','백범로','효창 골목길',[5737.8,5596.5]],
  ['pixelwalk','전자 골목','용산 전자길',[4983,6263.5]],
  ['wonhyowalk','물고기 등불','원효대교 물고기길',[3998.84,7000]],
  ['yeouiwalk','강변 장터','여의도 나들길',[3240.7,7288]]
];
export const southLinks=lines.flatMap(([key,via,area,mid],i)=>[false,true].map(back=>{
  const labels=[places[i],via,places[i+1]],id=key+(back?'back':'');
  const from=i+Number(back)>=5?6:3;
  return {id,from,i,back,key,labels,mid,area,gate:gates[i+Number(back)],
    start:[id,(back?labels.slice().reverse():labels).join(' → ')]}
}));
export const southStarts=from=>southLinks.filter(q=>q.from===from).map(q=>q.start);
export function southLink(courses,row,unpack){
  const line=courses.find(([a,b])=>a===3&&b===6);
  if(!line)return null;
  const path=unpack(line[3]),{i,from,mid,key,area,labels,back}=row;
  const at=([x,z])=>path.findIndex(([a,b])=>x===a&&z===b);
  const first=at(gates[i]),last=at(gates[i+1]);
  if(first<0||last<=first)return null;
  return parkWalk(path.slice(first,last+1),labels.slice(),mid,from,key,area,back)
}

// Straight OSM footway between the two small bends, 2.4 m wide.
// The positive transverse axis points over open water.
const [ax,az]=gates[4],dx=3538.8-ax,dz=7301.8-az;
export const span=Math.hypot(dx,dz),angle=Math.atan2(-dz,dx);
export const riverPoint=(d,v=0)=>[ax+(dx*d-dz*v)/span,az+(dz*d+dx*v)/span];
export const lanterns=[
  ['apricotfin','살구빛 비단잉어',211,'첫 번째 물결','비단잉어 등 밝히기'],
  ['bluefin','쪽빛 비단잉어',895,'달이 뜨는 여울','달빛 잉어 등 밝히기']
].map(([key,name,d,view,button],i)=>{
  const spot=riverPoint(d),target=riverPoint(d,9);
  return {key,name,d,view,button,i,spot,target,pitch:-.119,radius:9.7,maxGap:1.75,
    start:[key,name,...spot,angle+Math.PI,-.119]}
});
export const hues=[
  ['살구빛',0xff6843,0xffbe53],['쪽빛',0x467fff,0x67ffde],['진달래빛',0xea357c,0xffb3e1]
];
export const hueIndex=(saved,i)=>Number.isInteger(saved?.[i])&&hues[saved[i]]?saved[i]:i;
export const doubleStamp='원효대교 · 두 마리의 비단잉어';
// Only the road-side rail between the lens and the subject is hidden
// for the posed photograph. Rail collision lives in geography.js.
export const koiLens={active:false};
export const waterOffset=(x,z)=>((z-az)*dx-(x-ax)*dz)/span;
export const quietWater=(x,z)=>lanterns.some(v=>Math.hypot(x-v.spot[0],z-v.spot[1])<16.8);
export const ribbons=Array.from({length:61},(_,i)=>15+18*i).filter(m=>
  Math.abs(m-570)>18&&lanterns.every(v=>Math.abs(m-v.d)>16));
