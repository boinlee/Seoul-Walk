import {parkWalk} from './forestpath.js';

// Each observation point belongs to a footway on the original 5 → 3 line.
// The sets are fictional. They face the path from clear ground beside it.
function spot(key,name,short,view,button,mark,target,span,depth,focus){
  const angle=Math.atan2(mark[0]-target[0],mark[1]-target[1]),c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[target[0]+c*u+s*v,target[1]-s*u+c*v];
  return {key,name,short,view,button,spot:mark,target,span,depth,focus,angle,c,s,at,wild:true,radius:8.8,pitch:key==='owl'?-.163:-.07}
}
export const wildlife=[
  spot('squirrel','필동 다람쥐 숲','다람쥐','도토리를 양손에 꼭','다람쥐 관찰하기',[8643.03,3720.14],[8656.01,3720.91],4.81,2.95,2.03),
  spot('duck','북측순환로 원앙 연못','원앙','자그마한 물결을 따라','원앙 관찰하기',[8567.49,4194.06],[8558.64,4183.21],6.18,6.18,.836),
  spot('fawn','남측순환로 꽃사슴 뜰','꽃사슴','꽃밭에 숨은 흰 점','꽃사슴 관찰하기',[8414.84,4948.51],[8409.35,4961.39],5.41,3.73,1.52),
  spot('owl','솔숲 부엉이 쉼터','부엉이','솔가지 위의 둥근 눈','부엉이 관찰하기',[8223.47,4578.92],[8210.81,4581.84],5.36,3.02,4.02)
];
export const rest=spot('wildtea','남산 솔바람 찻집','찻집','산책 도시락과 차','솔바람 찻집',[8769.25,4653.14],[8753.63,4656.65],4.84,2.89);
rest.door=rest.at(0,3.8);
export const clearings=[wildlife[0],wildlife[1],rest,wildlife[2],wildlife[3]];
// Smaller unmanned landmarks, at gaps off the mapped carriageway.
const overlook=(key,name,mark,target)=>({...spot(key,name,name,null,null,mark,target,4.92,3.4),scenery:true});
export const scenery=[
  overlook('entrance','필동 숲길',[8601.34,3498.66],[8602.59,3485.72]),
  overlook('spring','돌샘 폭포',[8593.44,3914.33],[8581.45,3919.35]),
  overlook('wishes','소원 대숲',[8731.82,4412.51],[8744.79,4413.49]),
  overlook('shelter','달맞이 쉼터',[8660.33,4951.95],[8673.25,4953.32]),
  overlook('mushrooms','버섯 등불 정원',[8265.86,4738.16],[8254.53,4731.78]),
  overlook('evening','노을 정자',[7998.36,4293.15],[8006.39,4281.68])
];
export const forestLots=[...clearings,...scenery];
export const wildStops=clearings.map(e=>e.name);
export const foot=[8616.2,3500.1],fork=[8740.4,4792.2];
export const trails=[
  ['wildwalk',3,'남산 숲 도감',['필동 입구','솔바람 고개','남산 정상'],0,2],
  ['wildnorth',3,'남산 북쪽 숲',['필동 입구','원앙 연못','솔바람 고개'],0,1],
  ['wildsouth',3,'남산 남쪽 숲',['솔바람 고개','꽃사슴 뜰','남산 정상'],1,2],
  ['pildong',5,'필동 산책 · 보리의 첫 배달',['을지로','퇴계로','필동 입구'],-1,0]
];
export const guidedWild=id=>/^wild(walk|north|south)(back)?$/.test(id);
export const wildStarts=from=>trails.filter(t=>t[1]===from).flatMap(([key,,area,names])=>[
  [key,area+' · '+names[0]+' → '+names[2]],[key+'back',area+' · '+names[2]+' → '+names[0]]
]);
export const animalStarts=clearings.map(e=>e===rest?[e.key,e.name,...e.at(-1.53,7.34),e.angle-.18,-.167]:[e.key,e.name,...e.spot,e.angle,e.pitch]);
export function wildWalk(rows,id,from,unpack){
  const spec=trails.find(([key,district])=>from===district&&(id===key||id===key+'back'));
  if(!spec)return null;
  const row=rows.find(([a,b])=>a===5&&b===3);
  if(!row)return null;
  const all=unpack(row[3]),index=([a,b])=>all.findIndex(([x,z])=>x===a&&z===b);
  const cuts=[0,index(foot),index(fork),all.length-1];
  if(!cuts.every((v,i)=>!i||v>cuts[i-1]))return null;
  const [key,,area,names,i,j]=spec;
  const mid=key==='wildwalk'?fork:key==='wildnorth'?wildlife[1].spot:key==='wildsouth'?wildlife[2].spot:[8408.74,3049.18];
  return parkWalk(all.slice(cuts[i+1],cuts[j+1]+1),[...names],mid,from,key,area,key!==id)
}
export function clearing(x,z){
  if(x<7950||x>8810||z<3440||z>5010)return;
  return forestLots.find(e=>Math.abs(e.target[0]-x)<40&&Math.abs(e.target[1]-z)<40)
}
export function viewingLane(x,z){
  const e=clearing(x,z);
  if(!e)return false;
  const u=x-e.target[0],v=z-e.target[1],front=u*e.s+v*e.c;
  if(e.scenery)return front>-5&&front<15&&Math.abs(u*e.c-v*e.s)<7.8;
  return front>-9&&front<23&&Math.abs(u*e.c-v*e.s)<(front>10?10.1:12.6)
}

// A single clock drives both the wildlife rig and the observation lens.
export function behavior(e,t,show){
  const age=show?.start==null?Infinity:t-show.start;
  const play=age>=0&&age<4?Math.min(1,age*2,(4-age)*2):0;
  const wave=Math.sin(t*1.29),pulse=play*Math.sin(age<4?age*Math.PI*2:0);
  switch(e.key){
    case 'squirrel':return {x:0,y:1.046,z:.62,yaw:.27+.136*wave-.29*play,scale:1.24,play,pulse};
    case 'duck':{
      const a=t*.506;
      return {x:1.88*Math.sin(a)-.47,y:.232+.026*Math.sin(t*3.24),z:.836*Math.cos(a*2)+play*.35,
        yaw:1.28*Math.cos(a)*(1-play)+.94*play,scale:1.35,play,pulse}
    }
    case 'fawn':return {x:.259*Math.sin(t*.62),y:.196,z:.31,yaw:-.828+.071*wave+.469*play,scale:1.47,play,pulse};
    case 'owl':return {x:0,y:3.046,z:.816,yaw:.13*wave,scale:1.089,play,pulse}
  }
}
