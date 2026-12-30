import {workByTitle} from './railwork.js';
import {workWindow} from './railart.js';
import {face,brass,cream,iron,strand} from './streets.js';
import {shop} from './streetlife.js';

// Match only the mapped side of each building. A bay's inventory depends
// on its position within this wall, never on which chunk streamed in first.
export const facades=[
  [17338500,12760.8,4312.7,'성동교 꽃집|다리 밑 암실|숲길 가죽가방|모과나무 제과|건너편 서점'],
  [18686300,12775.3,4511.8,'비행 일지|도토리빵|편지지 상점|초록 실타래'],
  [17338800,12930.2,4671.8,'뚝섬 시계원|푸른 잉크|오후의 장미|역 앞 만년필|막차 커피'],
  [17340000,13084.7,4750.9,'아침 급행|철길 사진관'],
  [17340000,13101,4757.8,'종이비행기|양철 라디오|비행사 가방'],
  [15517900,13201.8,4843.6,'벽돌집 활판'],
  [15518100,13214.8,4844.9,'성수 전등|마루 시계'],
  [15517300,13228.3,4855.8,'저녁 인화소'],
  [15517600,13239.7,4856.4,'조각보 가방'],
  [15517200,13251.5,4863,'은사 양장점'],
  [15516400,13260.1,4870.7,'두꺼비 전파사'],
  [15516400,13262.3,4875.7,'오래된 우표'],
  [15516100,13296,4892.7,'쪽빛 직물'],
  [15516100,13307.1,4885.6,'여행 구두'],
  [15515800,13338.9,4903.2,'벽돌 가마빵|초승달 원두|성수 제본소'],
  [15515600,13370.2,4908.7,'삼각지 사진전|우편엽서|작은 우표전|성수 소인방'],
  [15515300,13391,4918,'우체부 구두|기찻길 꽃집|황동 스탠드'],
  [15515200,13410.6,4924.5,'단풍 제과|모퉁이 양장'],
  [12608200,13425.7,4927,'다음 장 서점|빨간 지갑'],
  [4970200,13473.7,4937.5,'폴라로이드 숍|우산과 밤등'],
  [4965400,13620.9,4995.5,'줄무늬 셔츠|유리잔 커피|골목 녹음실'],
  [4967400,13679,5018.4,'구두 설계실|성수역 달력|승강장 화원|손목시계|노을 필름'],
  [4967500,13703.3,5028.6,'수레바퀴 빵집|성수 전구|연무장 원단'],
  [18684600,13713.6,5038.5,'열차 시간표'],
  [15516100,13299.8,4883,'모퉁이 우편집'],
  [15516100,13287.4,4889.8,'한 땀 수선'],
  [12609300,13311.7,4881,'줄노트 공장|홍차와 스콘|수채화 한 장'],
  [15516000,13304.2,4905.7,'낮달 사진실|말린 꽃다발|빨간 벽돌서가|노란 전구'],
  [10138700,12848.3,4603.8,'왕십리로 꽃방|바닐라 식빵|도토리 문구|송이의 옷장|비행 일기'],
  [10138700,12825.9,4628.6,'나무 단추|뚝섬 책갈피'],
  [17338500,12764.1,4348.6,'성수 연 공방|바람떡 방앗간|쪽빛 물감|뭉게구름 제과|청사초롱'],
  [17338500,12803.9,4308.7,'강가의 필름|오리나무 찻집|소풍 옷감|갈대 서가|물비늘 화원|다리 끝 인쇄소']
];
const choices=[
  'flower camera bag bread book','book bread paper roll','clock paper flower paper coffee',
  'coffee camera','paper radio bag','paper','light clock','camera','bag','dress','radio','print',
  'roll','shoe','bread coffee book','print paper print paper','shoe flower light','bread dress',
  'book bag','camera silk','dress coffee radio','shoe paper flower clock camera','bread light roll','book',
  'paper','dress','book bread print','camera flower book light','flower bread paper dress book','roll paper','paper bread print bread silk','camera coffee roll book flower paper'
];
const captions={
  bag:'가방',camera:'사진',flower:'꽃집',bread:'제과',book:'책방',paper:'인쇄',roll:'원단',
  clock:'시계',coffee:'커피',radio:'소리',light:'조명',silk:'한지등',dress:'양장',print:'전시',shoe:'구두'
};
const walls=new Map(facades.map(([id,x,z,names],i)=>[[id,x,z].join(':'),names.split('|').map((name,j)=>{
  const item=choices[i].split(' ')[j],blade=captions[item],seed=i*7+j*5;
  return {item,seed,name,blade,caption:name+'\n'+blade,n:({print:10,dress:7,book:4,flower:8,bread:3})[item]}
})]));
export function ttukseomFront(k,f,s,a,owns,occupied,transom){
  if(s.x<12740||s.x>13730||s.z<4300||s.z>5060)return false;
  const bays=walls.get([f.id,s.x,s.z].join(':'));
  if(!bays)return false;
  const w=s.l/bays.length-.08;
  for(const [i,item] of bays.entries()){
    const t=(i+.5)/bays.length,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))continue;
    occupied.push([x,z]);
    const host=workByTitle.get(item.name);
    if(host){
      shop(k,x,z,a,w,item.seed%12,8,false,{...item,illustrated:true,customSign:true});
      workWindow(k,face(k,x,z,a),w,host);continue
    }
    shop(k,x,z,a,w,item.seed%12,8,f.h>5.7&&item.seed%4!==2,item);
    const p=face(k,x,z,a),edge=w*.46;
    if(f.id===17338500&&transom){transom(k,p,w,i,s.z,a);continue}
    if(item.seed%3===0){
      strand(k,p.point(-edge,3.66,.55),p.point(edge,3.66,.55),.273,13,[cream,0xffad63],.057)
    }else if(f.h>6.64){
      p.box(-edge,3.186,.117,.14,6.313,.183,iron);
      for(let j=0;j<4;j++)p.box(-edge,1+j*1.532,.134,.197,.083,.233,brass);
      for(let j=0;j<9;j++){
        const u=-edge+.146*j;
        k.bud(...p.point(u,3.567+.21*Math.cos(j*.62),.294),.21,.222,.156,j%2?0x547243:0x86ad5b)
      }
    }
  }
  return true
}
