// © OpenStreetMap contributors. Use the same edges as the street renderer.
// Each storefront is fictional. The two craftspeople on long, unmarked
// facades have a dedicated bay instead of a second shop over the old sign.
import {clockEnd} from './wangwalk.js';
import {sindangGate} from './sindang.js';
import {parkWalk} from './forestpath.js';

export const glassTitle='왕십리 눈꽃열차',glassStamp='왕십리 · 내 손으로 만든 스노볼';
const fronts=[
  [9957900,10827.8,2716.1,10841,2719.3,0,2,'ticketflower','차표 꽃집','연주',6,
   '선로 옆에 어떤 나무를 심을까요?','벚꽃나무','은행나무'],
  [9836000,10952.8,2734.1,10987.4,2743.1,2,6,'duskstudio','신당 사진관','윤재',3,
   '창밖에서 제일 오래 보고 싶은 하늘을 골라요.','살구빛 노을','보랏빛 달밤'],
  [6282200,11138.6,2748.2,11183.8,2749.7,3,7,'railpress','도선 인쇄','주안',7,
   '작은 기관차에 무슨 색을 입힐까요?','다홍 열차','청록 열차'],
  [10851500,11521.4,2871,11527.8,2874.7,0,1,'railsound','철길 소리사','소리',9,
   '기차가 들어오면 불을 켤 역사를 골라 보세요.','기와지붕 역','벽돌 시계탑'],
  [10869700,11613,2923.4,11630.2,2932.6,1,3,'whistlecoat','기적소리 옷장','해나',8,
   '목도리를 둘러 줄 친구가 필요해요.','빨간 목도리 눈사람','파란 목도리 토끼'],
  [11171000,11776.9,3017.5,11787.1,3024.7,1,2,'filmflakes','도선 필름','태오',5,
   '유리 안에서 천천히 내려올 빛을 골라요.','첫눈','금빛 별가루']
];
export const glassShops=fronts.map(([building,x0,z0,x1,z1,bay,count,key,title,who,skin,line,...options],index)=>{
  const dx=x1-x0,dz=z1-z0,t=(bay+.5)/count,angle=Math.atan2(-dz,dx);
  const x=x0+t*dx,z=z0+t*dz,c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v],door=at(.663,1.44);
  const pin={title,x:door[0],z:door[1],range:3.08,maxGap:12,story:who+'의 공방 · '+options.join(' / ')};
  return {key,title,who,line,options,index,glass:true,building,x0,z0,bay,count,x,z,angle,at,door,pin,
    start:[key,title,...at(-.42,4.17),angle+.151,-.128],goods:{skin,dialog:[title,who,line]}}
});
export const glassStops=glassShops.map(b=>b.title);
export const glassStarts=[['globewalk','신당 → 꽃열차 → 왕십리 시계탑'],['globewalkback','왕십리 시계탑 → 꽃열차 → 신당']];
export const onGlassWalk=id=>id==='globewalk'||id==='globewalkback';
export function glassWalk(rows,back,unpack){
  const row=rows.find(([a,b])=>a===5&&b===8);
  if(!row)return null;
  const path=unpack(row[3]),index=([x,z])=>path.findIndex(([a,b])=>a===x&&b===z);
  const start=index(sindangGate),end=index(clockEnd);
  if(start<0||end<=start)return null;
  return parkWalk(path.slice(start,end+1),['신당','상왕십리 꽃열차','왕십리 시계탑'],[11343.23,2800.25],5,'globewalk',glassTitle,back)
}
export function glassClear(x,z){
  if(x<10812||x>11802||z<2705||z>3040)return false;
  return glassShops.some(q=>{
    const u=x-q.x,v=z-q.z,d=u*Math.sin(q.angle)+v*Math.cos(q.angle);
    return d>0&&d<10.5&&Math.abs(u*Math.cos(q.angle)-v*Math.sin(q.angle))<4.61
  })
}
export const glassParts=d=>glassShops.map((_,i)=>[0,1].includes(d.glassTrain?.[i])?d.glassTrain[i]:null);
export const assembled=parts=>parts.filter(p=>p!==null).length;
export function fitPart(d,index,choice,save){
  if(!Number.isInteger(index)||!glassShops[index]||![0,1].includes(choice))return false;
  const old=d.glassTrain,items=d.collection;
  d.glassTrain=glassParts(d);d.glassTrain[index]=choice;
  if(assembled(d.glassTrain)===glassShops.length&&!items.includes(glassStamp))d.collection=[...items,glassStamp];
  if(save())return true;
  if(old===undefined)delete d.glassTrain;else d.glassTrain=old;
  d.collection=items;return false
}
