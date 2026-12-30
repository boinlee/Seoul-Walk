import {lanternFront} from './lanternshops.js';
import {hillFronts} from './hillfronts.js';
import {face,brass,cream,ink,wood,strand} from './streets.js';
import {shop} from './streetlife.js';

// Use a different name and merchandise in each measured display window.
const words=[
  '북아현 유채 안료 낮달 고개 자작나무 기억 먼지 구름 달력 언덕 수채화 담장 물감 다락 새벽 그림자 노란문 두송이 여백',
  '경기대 연필 첫수업 골목집 방학 교정 돌계단 재봉틀 종이배 오후 산들바람 여름 풀잎 실타래 작은별 앞마당 뒷문 모란 신입생 산책',
  '충정로 배롱나무 갈피 둥실 들꽃 지붕 위층 햇살 마당 아침 샛별 나무그늘 풍선 저녁달 하늘빛 채송화 초승달 단추 선물 사거리',
  '정동 경성 전차 서대문 큰길 모퉁이 다홍 달맞이 노을빛 등불 목화 비단 무지개 산책자 지평선 금빛 연희 오래된 지붕 노을'
].map(v=>v.split(' '));
const stock=[
  ['print','화실','수채화 전시',10],['coffee','다방','핸드드립'],['book','서림','오늘의 시',4],
  ['bread','과자점','밤 파이',3],['flower','꽃방','안개꽃',8],['paper','문구','그림 엽서'],
  ['camera','사진관','필름 현상'],['light','조명','들꽃 램프'],['silk','한지','종이 공방'],
  ['dress','양장점','주문 제작',7],['clock','시계점','시계 수리'],['radio','음향','진공관 수리']
];
const choices=[[0,2,5,4,8,6,1,3,7],[5,3,9,1,0,2,6,4,7],[4,7,1,3,10,2,6,9,5],[1,11,10,4,6,2,3,8,9]];
const next=[0,0,0,0];
const whaleShops=new Map([
  [5302.1,['아침물결 문구',5]],[5334.8,['고래빛 과자점',3]],[5343,['구름의 서재',4]],
  [5368.6,['바닷바람 사진관',10]],[5393.7,['물보라 꽃집',8]]
].map(([x,[name,n]],j)=>[x,{name,n,j,i:2,customSign:true}]));
export const hillWalls=new Map(hillFronts.map(([id,x,z,count,zone])=>{
  const goods=Array.from({length:count},(_,goodsIndex)=>{
    const seed=next[zone]++,i=choices[zone][seed%9],[item,blade,caption,n]=stock[i];
    if(!goodsIndex&&whaleShops.has(x))return {item,blade,caption,seed,...whaleShops.get(x)};
    return {name:words[zone][seed%20]+' '+blade,item,blade,caption,seed,n}
  });
  return [[id,x,z].join(':'),{goods,zone}]
}));

// The coloured transoms are painted once onto the local sign atlas. The
// deep jambs, lamps and sill are geometry, visible from oblique approaches.
const colors=['#fead91','#fcb977','#9bd2c8','#ffe39a','#dd9dcd'];
function stainedGlass(g,w,h,j){
  g.scale(w/256,h/256);
  g.fillStyle='#483045';g.fillRect(0,0,256,256);
  for(let i=0;i<11;i++){
    g.beginPath();g.moveTo(128,125);g.arc(128,125,113,Math.PI*(1+i/11),Math.PI*(1+(i+1)/11));g.closePath();
    g.fillStyle=colors[(i+j)%5];g.fill();g.strokeStyle='#572e39';g.lineWidth=4;g.stroke()
  }
  for(let i=0;i<5;i++){
    g.fillStyle=i%2?'#ffc57f':'#ffe8b0';g.fillRect(16+46*i,127,40,113)
  }
  g.fillStyle='#72323e';g.beginPath();g.arc(128,125,35,0,7);g.fill();
  g.fillStyle='#ffefb8';g.beginPath();g.arc(128,125,26,0,7);g.fill()
}
function arch(k,p,u,w,angle,n){
  const size=Math.min(2.3,w*.4);
  p.box(u,4.818,.154,size+.165,2.475,.122,0x69353b);
  k.sign('다방 유리창 '+n,...p.point(u,4.82,.23),size,2.38,angle,null,cream,false,(g,w,h)=>stainedGlass(g,w,h,n));
  p.box(u,3.636,.305,size+.21,.114,.526,cream);
  p.box(u,4.241,.246,.058,1.17,.042,wood);
  p.box(u,4.664,.242,size,.046,.05,wood)
}
function atelier(k,p,w,zone,n){
  const color=[0x366569,0x95463b,0x36435a,0x9f5341][zone];
  p.box(0,4.92,.081,w+.047,3,.119,color);
  for(const d of [-1,1]){
    const u=w*.222*d;
    p.box(u,4.74,.161,w*.366,1.925,.109,cream);
    p.box(u,4.74,.231,w*.343,1.793,.065,(n+d+2)%3?0xffc691:0x895667,0,0,0,true);
    for(const a of [-1,1])p.box(u+a*w*.061,4.74,.27,.061,1.81,.06,ink);
    p.box(u,5.197,.272,w*.36,.066,.061,ink);
    p.box(u,3.829,.337,w*.395,.143,.54,wood);
    if(n%2===0){
      for(let j=-4;j<=4;j++){
        const x=u+j*w*.039,v=4.02+.081*Math.cos(j*4+n);
        k.bud(...p.point(x,v,.441),.23,.221,.184,j%2?0x587353:0x97ad58);
        k.bud(...p.point(x+.03,v+.091,.525),.09,.097,.093,zone===2?0xf88db6:0xffce6b,true)
      }
    }
  }
  if(zone===0||n%4===1)strand(k,p.point(-w*.479,5.98,.61),p.point(w*.479,5.98,.61),.64,11,[0xffdb86,0xff8b99,0xfff5c2],.064);
  if(n%3===2)for(const s of [-1,1]){
    p.rod([s*w*.48,3.58,.24],[s*w*.48,5.73,.24],.036,brass);
    for(let i=0;i<6;i++)p.box(s*w*.48,3.66+i*.372,.229,.132,.085,.145,brass)
  }
}
export function hillShop(k,f,s,angle,owns,occupied){
  if(s.x<4720||s.x>5860||s.z<2600||s.z>3160)return false;
  const key=[f.id,s.x,s.z].join(':');
  if(paperPanels.has(key))return mural(k,paperPanels.get(key),s,angle,owns,occupied);
  const row=hillWalls.get(key);
  if(!row)return false;
  const {goods,zone}=row,w=s.l/goods.length-.05;
  for(const [j,info] of goods.entries()){
    const t=(j+.5)/goods.length,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),n=info.seed;
    shop(k,x,z,angle,w,info.n??((n*5+zone)%12),zone===3?5:7,f.h>5.56&&n%5!==1,info);
    if(info.customSign)lanternFront(k,p,angle,w,info);
    occupied.push([x,z]);
    if(f.h<6.46)continue;
    if(zone!==3)atelier(k,p,w,zone,n);
    else{
      p.box(0,4.972,.066,w+.044,3.174,.098,0x844038);
      for(const d of [-1,1]){
        arch(k,p,d*w*.225,w,angle,n%5);
        p.box(d*w*.47,4.83,.192,.195,2.741,.3,0xb5644e);
        for(let i=0;i<6;i++)p.box(d*w*.47,3.72+i*.435,.201,.22,.092,.315,0xf5b184)
      }
      p.box(0,6.116,.257,w+.044,.155,.494,cream);
      p.glow(0,4.28,.519,2.6,0xff934e);
      strand(k,p.point(-w*.482,4.27,.606),p.point(w*.482,4.27,.606),.727,9,[0xffb963,0xffce94],.074)
    }
    p.box(0,6.4,.205,w+.052,.19,.69,ink)
  }
  return true
}

// At the corner the path passes within 77 cm of the masonry. Painted
// panels replace projecting shop fittings. Even the trim is only 11 cm deep.
const paperPanels=new Map([
  ['14699400:5383.4:2871',['그림책 극장',0]],
  ['14179700:5823.3:2754.4',['하늘 여행',1]],
  ['14179800:5838.4:2728.9',['충정로 다방',2]]
]);
function poster(g,w,h,j,theme){
  g.scale(w/320,h/256);
  const grad=g.createLinearGradient(0,0,0,256);
  const colors=[['#233e68','#d4827f'],['#22607c','#f9937f'],['#662c51','#ffba81']][theme];
  grad.addColorStop(0,colors[0]);grad.addColorStop(1,colors[1]);
  g.fillStyle=grad;g.fillRect(0,0,320,256);
  g.strokeStyle='#fadba0';g.lineWidth=2;g.strokeRect(7,7,306,242);
  const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const n=(theme+j)%3;
  for(let i=0;i<38;i++)disc(18+((i*51+j*81)%284),20+((i*29+n*3)%113),1+(i%3)*.4,'#ffecb1');
  disc(80+72*n,89,51,'#ffe9b0');
  for(let i=0;i<12;i++){
    const x=18+i*24,y=131+29*Math.sin(i*9+n);
    g.fillStyle='#273754';g.fillRect(x,y,23,232-y);
    g.fillStyle='#ffc783';
    for(let m=y+8;m<216;m+=14)g.fillRect(x+6,m,10,6)
  }
  for(let i=0;i<6;i++){
    const x=21+47*i,h=161+(i+j)%3*9;
    g.fillStyle='#16253e';g.beginPath();g.moveTo(x-4,229);g.lineTo(x-4,h);g.lineTo(x+23,h-24);
    g.lineTo(x+51,h);g.lineTo(x+51,229);g.fill();
    g.fillStyle='#fbd18b';g.fillRect(x+12,h+6,9,14);g.fillRect(x+25,h+6,9,14)
  }
  g.fillStyle='#fff1c8';g.font='bold 22px sans-serif';g.textAlign='center';
  g.fillText(['골목에 뜬 달','지붕 위에서','별이 내린 밤'][n],160,239)
}
const TAU=Math.PI*2;
function mural(k,wall,s,angle,owns,occupied){
  const count=Math.round(s.l/3.51),w=s.l/count;
  const [title,theme]=wall;
  for(let i=0;i<count;i++){
    const f=(i+.5)/count,x=s.x+s.dx*f,z=s.z+s.dz*f;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle);
    occupied.push([x,z]);p.shade(0,w,.109);
    p.box(0,1.655,.028,w+.006,3.3,.063,[0x7b3642,0x1d4753,0x653335][theme]);
    p.box(0,.305,.078,w,.058,.053,brass);
    if(i%4===1){
      p.sign(title,0,1.608,.072,w-.292,1.144,'#293347','#ffdd97',true);
      p.sign('✦    '+(i+1)+'    ✦',0,2.526,.074,1.63,.485,'#293347','#ffecad',true)
    }else k.sign('노을 벽화 '+theme+' '+i%3,...p.point(0,1.573,.074),w-.208,2.237,angle,null,cream,false,(g,w,h)=>poster(g,w,h,i,theme));
    p.box(0,3.101,.082,w-.139,.048,.044,0xffdf8e,0,0,0,true);
    p.glow(0,3.031,.103,1.736,0xffad58);
    k.pool(x,z,angle,w+1.431,2.459,0xffab54)
  }
  return true
}
