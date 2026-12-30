import {wowFronts} from './wausanfronts.js';
import {face,iron,cream,ink,wood,strand} from './streets.js';
import {shop} from './streetlife.js';

const words=[
  '와우산 낮공연 앙코르 빨간문 드럼 버스킹 솔솔 지하실 동아리 셋리스트 밤샘 목요일 유리잔 새벽별 마당 통기타 밀크티 고백 밴드 자전거',
  '음표 무대 합주 토요일 합정 단골 리듬 청춘 뮤지션 시월 공중전화 시나몬 다락방 전주곡 가을밤 골목끝 산책자 계단 초록빛 두근두근',
  '칸과칸 동교 원고지 책갈피 펜촉 그림자 파란새 말풍선 대사 연필 햇빛 화가 그림책 단편 색연필 숲길 방학 낙서 캐리커처 소나기',
  '하교 교정 중간고사 졸업 신촌 강의실 담쟁이 친구 소풍 청포도 종이컵 청춘관 파랑 낭만 칠판 해바라기 동문 회전문 오후반 목련'
].map(v=>v.split(' '));
const trades=['레코드','기타','음반사','제과','만화방','문구','빈티지','수선실','꽃집','화실','사진관','극장'];
const tags=['중고 음반','기타 수리','새 음반','구운 과자','오늘의 만화','화구 판매','빈티지 의류','맞춤 수선','꽃 한 송이','드로잉 수업','필름 현상','오늘의 영화'];
const order=[[0,1,6,10,2,3,11,4,8],[7,0,10,1,3,6,11,2,9],[4,9,5,10,8,2,11,3,1],[3,8,1,4,6,0,5,10,11]];
const used=[0,0,0,0];
export const wowWalls=new Map(wowFronts.map(([id,x,z,num,zone])=>{
  const bays=Array.from({length:num},()=>{
    const seed=used[zone]++,n=order[zone][seed%9];
    return {n,seed,name:words[zone][seed%20]+' '+trades[n],blade:trades[n],caption:tags[n]}
  });
  return [[id,x,z].join(':'),{bays,zone}]
}));
const neon=[0xff7293,0x8afbf0,0xffb967,0x99cdfa];
function upstairs(k,p,w,zone,{n,seed}){
  const t=neon[(zone+seed)%4],trim=[0x562940,0x1c4150,0x325b63,0x764048][zone];
  p.box(0,4.889,.035,w+.045,2.978,.095,trim);
  p.box(0,6.365,.117,w+.044,.144,.467,iron);
  p.box(0,6.303,.353,w-.07,.044,.054,t,0,0,0,true);
  if(n===0||n===1||n===2){
    // A second-floor rehearsal room, large backlit record and equalizer bars.
    const r=Math.min(w*.192,1.147),a=-w*.21;
    for(const [i,f] of [1,.935,.86,.826,.44,.128].entries()){
      const v=.112+i*.036;
      p.rod([a,4.887,v],[a,4.887,v+.038],f*r,[t,ink,0x544667,ink,t,trim][i],i===0||i===4)
    }
    for(let i=0;i<11;i++){
      const x=w*(.045+i*.036);
      for(let j=0;j<3+3*Math.sin(i*.69+seed)**2;j++)p.box(x,4.122+.273*j,.149,w*.028,.192,.086,j<4?t:0xff9389,0,0,0,true)
    }
    p.glow(a,4.88,.354,2.172,t)
  }else{
    for(const d of [-1,1]){
      const a=w*.219*d;
      p.box(a,4.828,.101,w*.388,2.101,.075,cream);
      p.box(a,4.828,.159,w*.367,1.972,.047,(seed+d+2)%4?0xffca91:0x705170,0,0,0,true);
      for(let j=-1;j<=1;j++)p.box(a+w*j*.089,4.838,.207,.048,1.99,.062,wood);
      p.box(a,5.249,.209,w*.371,.06,.068,ink);
      p.box(a,3.749,.327,w*.404,.153,.561,trim);
      if(seed%3!==0)for(let i=-3;i<=3;i++){
        const x=a+i*w*.052,b=3.946+.093*Math.sin(i+seed);
        k.bud(...p.point(x,b,.382),.212,.223,.234,i%2?0x477649:0x84a84c);
        k.bud(...p.point(x,b+.12,.526),.094,.094,.092,i%2?t:0xffcb65,true)
      }
    }
    if(zone===3||seed%2)strand(k,p.point(-w*.46,6.032,.54),p.point(w*.46,6.032,.54),.782,10,[cream,t,0xffb16e],.069)
  }
}
// The path squeezes to 60 cm beside these panes. Flush posters keep both
// the player and the over-the-shoulder camera clear of projecting awnings.
function posterStrip(k,s,angle,owns,album){
  const names=album?['드럼','합주실','베이스','일렉 기타']:['하루 한 컷','만화 전시','고양이 밴드','금요일 개막'];
  const w=s.l/4;
  for(let j=0;j<4;j++){
    const x=s.x+s.dx*(j+.5)/4,z=s.z+s.dz*(j+.5)/4;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),t=neon[j],base=album?0x32293f:0x164957;
    p.box(0,1.871,.036,w-.04,3.704,.062,base);
    p.box(0,3.64,.086,w-.08,.047,.044,t,0,0,0,true);
    p.sign(names[j],0,2.805,.098,w*.827,.804,album?'#503457':'#124155','#ffedb7',true);
    for(let i=-5;i<=5;i++){
      const h=.2+1.486*Math.sin(i*.51+1.9*j)**2;
      p.box(i*w*.071,.369+h/2,.092,w*.047,h,.03,t,0,0,0,true)
    }
    p.box(0,.246,.096,w-.04,.06,.043,t,0,0,0,true)
  }
}
export function wausanShop(k,f,s,angle,owns,occupied,plushCounter){
  if(s.x<2060||s.x>3110||s.z<3520||s.z>3990)return false;
  if(f.id===10750100&&s.x===2611.4||f.id===10748300&&s.x===2631.6){
    posterStrip(k,s,angle,owns,f.id===10750100);return true
  }
  const row=wowWalls.get([f.id,s.x,s.z].join(':'));
  if(!row)return false;
  const {bays,zone}=row,w=s.l/bays.length-.059;
  for(const [j,item] of bays.entries()){
    const m=(j+.5)/bays.length,x=s.x+s.dx*m,z=s.z+s.dz*m;
    if(!owns(x,z))continue;
    const counter=plushCounter?.(k,x,z,angle,w,item);
    shop(k,x,z,angle,w,item.n,7,!!counter||f.h>5.53&&item.seed%4!==2,counter||item);
    if(!counter&&f.h>=6.52)upstairs(k,face(k,x,z,angle),w,zone,item);
    occupied.push([x,z])
  }
  return true
}
