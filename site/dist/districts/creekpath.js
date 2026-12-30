import {parkWalk} from './forestpath.js';

// Original lantern designs on the existing Cheonggyecheon exhibition grid.
// Keep the player on the bank. Only the light sculptures sit over water.
export const creekScenes=[
  ['moonhare','청계광장 달토끼등','달토끼와 떡 찧기','보름달 아래 방앗간',[6972.12,2300.66],[6971,2314.54],-0.115],
  ['silkwings','광통교 나비등','나비 날개 물들이기','한 쌍의 비단 날개',[7250.3,2349.94],[7251,2340.75],-.083],
  ['bluedragon','청계천 청룡등','청룡과 여의주 놀이','여의주를 좇는 청룡',[7423.49,2380.24],[7427,2366.3],-.093]
].map(([key,name,button,view,spot,target,pitch],index)=>{
  const angle=Math.atan2(spot[0]-target[0],spot[1]-target[1]);
  return {key,name,button,view,spot,target,pitch,index,angle,c:Math.cos(angle),s:Math.sin(angle),radius:7.23}
});
export const wingColors=[
  ['복숭아',0xff607c,0xffba52,0xffed93],['청옥',0x1882d9,0x35dab9,0xacffce],['라일락',0x9353e3,0xff7eca,0xffdaad]
];
export const creekStamp='청계천 등불길 · 물 위의 세 친구';
export const creekStarts=[
  ['lanterns','청계광장 → 광통교 → 소원등'],['lanternsback','소원등 → 광통교 → 청계광장'],
  ...creekScenes.map(e=>[e.key,e.name,...e.spot,e.angle,e.pitch])
];
export const plazaGate=[6854.2,2292];
export function creekWalk(rows,id,unpack){
  const row=rows.find(([a,b])=>a===1&&b===2);
  if(!row||!/^(lanterns|wordwalk)(back)?$/.test(id))return null;
  const line=unpack(row[3]),start=line.findIndex(([x,z])=>x===plazaGate[0]&&z===plazaGate[1]);
  if(start<1||start>=line.length-1)return null;
  if(id.startsWith('wordwalk'))return parkWalk(line.slice(0,start+1),['광화문','세종대로','청계광장'],
    [6817.2,2050],1,'wordwalk','해치의 낱말길',id==='wordwalkback');
  return parkWalk(line.slice(start),['청계광장','광통교','소원등'],[7158.1,2343.5],2,'lanterns','등불길',id==='lanternsback')
}
export function exhibitNear(x,z){
  if(x<6930||x>7460||z<2270||z>2420)return;
  return creekScenes.find(({spot:[a,b]})=>Math.abs(x-a)<37&&Math.abs(z-b)<33)
}
export function creekClear(x,z){
  const e=exhibitNear(x,z);
  if(!e)return false;
  const u=x-e.target[0],v=z-e.target[1],front=u*e.s+v*e.c;
  return front>-2&&front<22&&Math.abs(u*e.c-v*e.s)<8.5
}
