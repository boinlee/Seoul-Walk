import {booth as recordShop,recordClear,recordHit} from './moonrecord.js';
import {ringFair,ringHit,ringSight} from './ringfair.js';
import {exitEnd} from './wangwalk.js';
import {fox,foxClear} from './foxpath.js';
import {haechi,sail} from './wordwalk.js';
import {spoolCat,sindangGate} from './sindang.js';
import {inletSpace} from './inletwalk.js';
import {groveSpace} from './grovepath.js';
import {whale} from './whalepath.js';
import {nearPaper,clearPaper} from './pagewalk.js';
import {clearing,viewingLane} from './wildpath.js';
import {filmLots,carousel} from './filmwalk.js';
import {displays,bridge} from './airmail.js';
import {exhibition,inGallery,wheel} from './ceramics.js';
import {exhibitNear,creekClear} from './creekpath.js';
import {streetArt,artFootprint,narrowWalk} from './wausan.js';
import {hillRegion,hillObstacle} from './hillpath.js';
// The short walks are slices of the same OSM lines as the main trail.
// Each spot is on a footway. The installations face it from the open side.
import {parkWalk} from './forestpath.js';

export const exhibits=[
  {key:'bloomtrain',name:'상왕십리 꽃열차',short:'꽃열차',view:'꽃을 싣고 가는 증기기관차',button:'꽃열차 사진 찍기',
    spot:[11343.23,2800.25],target:[11347.46,2784.82],pitch:-.103,base:2.82,span:9.72,depth:2.32},
  {key:'clocktower',name:'왕십리 시계탑',short:'시계탑',view:'금빛 시계를 도는 꼬마 기차',button:'시계탑 열차 출발',
    spot:[11948.51,3158.95],target:[11949.53,3142.99],pitch:-.239,base:6.09,span:7.85,depth:4.14},
  {key:'skypond',name:'건대입구 하늘 연못',short:'하늘 연못',view:'밤하늘을 헤엄치는 금붕어',button:'금붕어에게 먹이 주기',
    spot:[15127.10,5608.19],target:[15119.91,5625.77],pitch:-.166,base:4.8,span:9.14,depth:6.67},
  {key:'jellywalk',name:'아차산로 해파리길',short:'해파리길',view:'물빛 아래 떠다니는 해파리',button:'해파리길 찍기',
    spot:[15565.95,5750.21],target:[15584.99,5755.89],pitch:-.184,grove:true}
].map((q,i)=>{
  const [x,z]=q.spot,[a,b]=q.target,angle=Math.atan2(x-a,z-b);
  return {...q,index:i,angle,c:Math.cos(angle),s:Math.sin(angle),radius:8.37}
});
export const haengdang=[12608.4,3541.1];
export const aquariumGates=[[13864.7,5093.1],[16339.4,6355.6]];
const trips=[
  ['platform',5,8,sindangGate,haengdang,['신당','왕십리','행당동'],'꽃열차와 시계탑'],
  ['aquarium',8,9,...aquariumGates,['성수역','건대입구','자양로'],'하늘 수족관'],
  ['campuswalk',5,8,haengdang,bridge,['행당동','대학가 골목','성동교'],'행당 대학가',[12723.1,3746.6]],
  ['haengwalk',5,8,exitEnd,haengdang,['왕십리역 8번 출구','종이별 작업실','행당동'],'행당 공방길',[12346.9,3547.1]]
];
export function exhibitStarts(n){
  const [key,,,,,labels]=trips[n];
  return [[key,labels.join(' → ')],[key+'back',[...labels].reverse().join(' → ')],
    ...exhibits.slice(2*n,2*n+2).map(v=>[v.key,v.name,...v.spot,v.angle,v.pitch])]
}
export function exhibitTrail(rows,id,from,unpack){
  const trip=trips.find(([key,district])=>district===from&&(id===key||id===key+'back'));
  if(!trip)return null;
  const [key,a,b,start,end,labels,name,middle]=trip;
  const row=rows.find(r=>r[0]===a&&r[1]===b);
  if(!row)return null;
  const all=unpack(row[3]),index=p=>all.findIndex(q=>p[0]===q[0]&&p[1]===q[1]);
  const first=index(start),last=index(end);
  if(first<0||last<=first)return null;
  const walk=parkWalk(all.slice(first,last+1),[...labels],middle??exhibits[from===5?1:2].spot,from,key,name,id!==key);
  // The clock on the other side of the square has its own crossing walk.
  if(key==='haengwalk')walk.maxStopGap=15;
  return walk
}
export const ticketStamp='왕십리에서 건대까지 · 네 장의 풍경';
export const tunnelAngle=-.2902;
export const tunnelPoint=(u,v)=>[15565.95+u*Math.cos(tunnelAngle)+v*Math.sin(tunnelAngle),
  5750.21-u*Math.sin(tunnelAngle)+v*Math.cos(tunnelAngle)];
export const ribs=[-28,-20,-12,-4,4,12,20,28];
export const jellyPosts=ribs.flatMap(d=>[-1.93,2.91].map(v=>tunnelPoint(d,v)));
function region(x,z){
  if(foxClear(x,z))return fox;
  if(x<3000)return streetArt(x,z);
  if(x<5600)return hillRegion(x,z);
  if(x>7950&&x<8810&&z>3440&&z<5010)return clearing(x,z);
  if(x>5600&&x<6060&&z>2260&&z<2910)return filmLots.find(e=>Math.hypot(x-e.target[0],z-e.target[1])<40);
  if(x>12728&&x<13559&&z>4348&&z<5016)return displays.find(e=>Math.abs(x-e.target[0])<42&&Math.abs(z-e.target[1])<42);
  const paper=nearPaper(x,z);if(paper)return paper;
  if(x>11308&&x<11385&&z>2756&&z<2821)return exhibits[0];
  if(x>11910&&x<11990&&z>3110&&z<3187)return exhibits[1];
  if(x>15083&&x<15160&&z>5582&&z<5662)return exhibits[2]
}
export function keepClear(x,z){
  if(recordClear(x,z)||ringSight(x,z)||foxClear(x,z))return true;
  if(inletSpace(x,z)||groveSpace(x,z)||narrowWalk(x,z)||creekClear(x,z))return true;
  if(x>14936&&x<14958&&z>5513&&z<5533){
    const a=x-whale.target[0],b=z-whale.target[1];
    if(Math.abs(a*whale.c-b*whale.s)<5.4&&a*whale.s+b*whale.c<12.2)return true
  }
  if(x>9431&&x<9509&&z>2627&&z<2642)return true;
  if(x>12734&&x<12756&&z>4246&&z<4259)return true;
  if(x>12742&&x<12780&&z>4348&&z<4377)return true;
  const e=region(x,z);
  if(e){
    const u=x-e.target[0],v=z-e.target[1];
    const along=u*e.c-v*e.s,front=u*e.s+v*e.c;
    // Keep both approaches and the orbit behind the photo mark clear.
    if(e.paper)return clearPaper(e,along,front);
    if(e.wild)return viewingLane(x,z);
    if(e.festival){
      // Protect a narrowing sight line, not the whole park. The gallery and
      // snack cart have no orbit camera, so trees can stay close to the path.
      if(e===carousel||e.key==='starlight')return front>-8&&front<25&&Math.abs(along)<22;
      const end=e.key==='playbills'||e.key==='popcorn'?13:25;
      return front>-6&&front<end&&Math.abs(along)<Math.max(3.9,e.span+4-Math.max(front-6,0)*.36)
    }
    if(e.mail&&front>-8&&front<25&&Math.abs(along)<22)return true;
    if(e.key==='goldfish'&&Math.abs(along)<15.8&&Math.abs(front)<5.2)return true;
    if(front>3&&front<16&&Math.abs(along)<21.5)return true;
    return Math.abs(along)<e.span+1.8&&Math.abs(front-9)<18
  }
  if(x>15526&&x<15606&&z>5731&&z<5771){
    const u=x-15565.95,v=z-5750.21;
    return Math.abs(u*Math.cos(tunnelAngle)-v*Math.sin(tunnelAngle))<34&&Math.abs(u*Math.sin(tunnelAngle)+v*Math.cos(tunnelAngle))<5.3
  }
  return false
}
export function installationAt(x,z){
  if(recordHit(x,z))return recordShop;
  if(ringHit(x,z))return ringFair;
  if(inGallery(x,z))return exhibition;
  if(x<3000)return artFootprint(x,z);
  if(x<5600)return hillObstacle(x,z);
  const e=region(x,z);
  if(e){
    const u=x-e.target[0],v=z-e.target[1];
    if((e.paper||e.mail||e.festival&&e!==carousel||e.wild&&e.key!=='duck'||e.index===0)?Math.abs(u*e.c-v*e.s)<e.span&&Math.abs(u*e.s+v*e.c)<e.depth:u*u+v*v<e.depth**2)return e
  }
  if(x>15532&&x<15600&&z>5736&&z<5766)return jellyPosts.find(([a,b])=>(a-x)**2+(b-z)**2<.16)
}
export function exitDisplay(x,z){
  const e=installationAt(x,z);
  if(!e)return [x,z];
  if(e===recordShop)return recordShop.at(0,2.64);
  if(Array.isArray(e))return [e[0]+.68*Math.cos(tunnelAngle),e[1]-.68*Math.sin(tunnelAngle)];
  return [e.target[0]+(e.depth+1)*e.s,e.target[1]+(e.depth+1)*e.c]
}

// A brief glance toward the plaza while following the route. The movement
// vector is unchanged. Release the view before the next intersection.
export function glance(x,z,dx,dz){
  const north=x>7720&&x<7792&&z>1291&&z<1312?exhibition:
    x>7507&&x<7523&&z>908&&z<971?{target:wheel.door}:null;
  const pod=x>14916&&x<14981&&z>5508&&z<5537?whale:null;
  const hoop=x>9922&&x<10001&&z>2751&&z<2781?spoolCat:null;
  const plaza=x>6783&&x<6800&&z>1744&&z<1811?haechi:
    x>6830&&x<6863&&z>2237&&z<2293?sail:null;
  const rings=x>12722&&x<12768&&z>3750&&z<3812?ringFair:null;
  const record=x>3507&&x<3578&&z>3431&&z<3441?recordShop:null;
  const e=record||rings||plaza||pod||hoop||north||region(x,z)||exhibitNear(x,z);
  if(!e)return 0;
  const u=e.target[0]-x,v=e.target[1]-z,n=Math.hypot(dx,dz);
  if(n<.001)return 0;
  const along=(dx*u+dz*v)/n,side=(dz*u-dx*v)/n;
  if(along<0||along>32||Math.abs(side)<(pod?3:5)||Math.abs(side)>27)return 0;
  const ramp=Math.min(1,(32-along)/15,along/7);
  return Math.sign(side)*Math.min(.866,Math.atan2(Math.abs(side),along)*.945)*ramp*ramp*(3-2*ramp)
}
