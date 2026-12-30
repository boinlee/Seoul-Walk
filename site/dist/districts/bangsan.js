import {marketTrail} from './bangsan-data.js';
import {parkWalk} from './forestpath.js';

export function marketWalk(back){
  return parkWalk(marketTrail,['을지로','방산시장','동대문 DDP'],marketTrail[46],5,'bangsan','밤의 간판길',back)
}
export const marketWalkStarts=[
  ['bangsan','을지로 → 방산시장 → 동대문 DDP'],
  ['bangsanback','동대문 DDP → 방산시장 → 을지로']
];

// Workshop positions use the midpoints and outward normals of three
// building edges. The signs and characters belong to the fictional walk.
export const signMakers=[
  [10724100,8524.1,2587.3,8547.8,2586.4,'neontube','을지 달전구','을지로','나의 불빛','네온 간판','달과 별'],
  [5142600,8850.2,2349.2,8850.9,2383.8,'paperbird','방산 종이새','방산시장','안녕, 서울','종이 간판','종이학'],
  [2026100,9382.3,2577.4,9402.8,2581.8,'stitch','새벽 재봉실','동대문','우리의 새벽','천 간판','조각보']
].map(([id,x,z,a,b,key,title,area,line,trade,symbol],index)=>{
  const angle=Math.atan2(z-b,a-x),sx=Math.sin(angle),cz=Math.cos(angle);
  const at=(u,v)=>[(x+a)/2+u*cz+v*sx,(z+b)/2-u*sx+v*cz];
  return {id,x,z,key,title,area,line,trade,symbol,index,angle,at,kind:index+27,
    door:at(-1.085,1.377),spawn:[...at(.333,index===2?2.425:4.274),angle+.025,-.118]}
});
marketWalkStarts.push(...signMakers.map(v=>[v.key,v.title,...v.spawn]));
export const underSign=(x,z)=>x>8510&&x<9420&&z>2340&&z<2610&&
  signMakers.some(m=>Math.hypot(x-m.door[0],z-m.door[1])<10.6);
export const garlands=[
  {key:'bulblane',name:'을지로 전구 골목',short:'전구 골목',view:'무지갯빛 전구 행렬',button:'전구 골목 찍기',
    spot:[8367.44,2667.81],target:[8377.55,2645.55],pitch:-.185,grove:true,radius:6.85},
  {key:'paperlane',name:'방산시장 종이꽃길',short:'종이꽃길',view:'접은 종이꽃이 피는 길',button:'종이꽃길 찍기',
    spot:[8773.4,2356.88],target:[8798.37,2353.51],pitch:-.185,grove:true,radius:7.5},
  {key:'silklane',name:'동대문 비단길',short:'비단길',view:'바람을 따라 흐르는 비단',button:'비단길 찍기',
    spot:[9130.48,2564.06],target:[9163.8,2570],pitch:-.153,grove:true,radius:9.2}
];
marketWalkStarts.push(...garlands.map(({key,name,spot:[x,z],target:[a,b],pitch})=>[key,name,x,z,Math.atan2(x-a,z-b),pitch]));

// Along the 2.1 m sidewalk, set the south posts between footway and road.
export const silkAngle=Math.atan2(-13.3,74.9);
export const silkAt=(d,v=0)=>[9123+d*Math.cos(silkAngle)+v*Math.sin(silkAngle),
  2562.76-d*Math.sin(silkAngle)+v*Math.cos(silkAngle)];
export const silkFrames=[0,12,24,36,48,60,72];
export const silkSides=[-3.28,1.79];
export const silkPosts=silkFrames.flatMap(d=>silkSides.map(v=>silkAt(d,v)));
export function showLane(x,z){
  if(x>9118&&x<9199&&z>2553&&z<2583){
    const d=(x-9123)*Math.cos(silkAngle)-(z-2562.76)*Math.sin(silkAngle);
    const v=(x-9123)*Math.sin(silkAngle)+(z-2562.76)*Math.cos(silkAngle);
    return d> -4&&d<76&&v> -6.81&&v<3.56
  }
  return x>8761&&x<8814&&z>2348&&z<2363||x>8355&&x<8394&&z>2613&&z<2690
}

// A freestanding piece on the paved open area by Euljiro 16-gil.
export const typewriter={name:'을지로 하늘 타자기',short:'하늘 타자기',spot:[8302.02,2672.45],
  target:[8318.7,2667.7],key:'typewriter',radius:10.62,pitch:-.162,span:13.6,
  button:'하늘에 편지 쓰기',view:'하늘로 보낸 한 줄'};
const {spot:[px,pz],target:[tx,tz]}=typewriter;
export const keyAngle=Math.atan2(px-tx,pz-tz);
marketWalkStarts.push([typewriter.key,typewriter.name,px,pz,keyAngle,typewriter.pitch]);
export function nearKeys(x,z){return x>8291&&x<8332&&z>2653&&z<2680}
export function onKeys(x,z){
  if(!nearKeys(x,z))return false;
  const u=(x-tx)*Math.cos(keyAngle)-(z-tz)*Math.sin(keyAngle);
  const v=(x-tx)*Math.sin(keyAngle)+(z-tz)*Math.cos(keyAngle);
  return Math.abs(u)<5.327&&v> -2.166&&v<3.337
}
export function leaveKeys(x,z){
  if(onKeys(x,z))return [tx+4.2*Math.sin(keyAngle),tz+4.2*Math.cos(keyAngle)];
  for(const [a,b] of silkPosts)if(Math.hypot(a-x,b-z)<.493)return [a+.73*Math.sin(silkAngle),b+.73*Math.cos(silkAngle)];
  return [x,z]
}
